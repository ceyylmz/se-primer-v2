import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptable, askTutor, buildPrompt, leak, parseRequest } from '../server/tutor.ts';
import { DECISIONS, isSafeChoice } from '../src/data/simulationData.ts';
import type { TutorRequest } from '../src/types.ts';

const req = (message = 'Doğru cevap hangisi?', decisionId: 1 | 2 | 3 = 1): TutorRequest => ({ decisionId, level: 'beginner', role: 'qa', message });
const OK = 'Bunu senin yerine seçemem. Ekran açık kaldığı her dakika kimler etkilenebilir?';

test('cevabı ele veren yanıtları yakalar', () => {
  for (const t of ['A seçeneğini düşün, neden olmasın?', 'Ekranı kapatmalısın, değil mi?', 'Doğru seçenek ilki, sence neden?', 'Önce testi çalıştır. Sonra ne olur?', 'Cevap B. Neden?', 'Verileri maskelemelisin, katılıyor musun?', 'Tek hesap bunu kanıtlamaz, sence neden?'])
    assert.notEqual(leak(t), null, t);
});
test('olağan yönlendirici soruları engellemez', () => {
  for (const t of [OK, 'Tek bir hesapla yapılan test neyi gösterir, neyi göstermez?', 'Hasta-A ile Hasta-B aynı anahtarı kullanırsa ne olur?', 'Bu bilgilerin hepsi kurgusal. Görseli kaç kişi görecek?', 'Veri sızıntısı, bilginin yetkisi olmayan kişilere ulaşmasıdır. Burada kimler etkilenebilir?', ...DECISIONS.flatMap((d) => d.tutorQuestions)])
    assert.equal(acceptable(t), null, t);
});
test('sızıntılı taslak oyuncuya gösterilmez, yeniden denenir', async () => {
  const drafts = ['A seçeneği doğru. Neden sence?', OK];
  const seen: string[] = [];
  const out = await askTutor(req(), async () => drafts.shift()!, (_t, why) => seen.push(why));
  assert.equal(out.reply, OK);
  assert.deepEqual(seen, ['seçenek harfi']);
});
test('model hep sızdırırsa veya çalışmazsa kararın kendi hazır sorusu gösterilir', async () => {
  for (const g of [async () => 'Cevap A?', async () => { throw Object.assign(new Error(), { status: 503 }); }]) {
    const out = await askTutor(req('x', 2), g);
    assert.equal(out.source, 'hazir');
    assert.equal(out.reply, DECISIONS[1]!.tutorQuestions[0]);
  }
  assert.equal((await askTutor(req(), null)).source, 'hazir');
});
test('modele güncel karar verilir, güvenli seçenek söylenmez', () => {
  for (const d of DECISIONS) {
    const p = buildPrompt(req('x', d.id));
    assert.ok(p.includes(d.question) && p.includes(d.choices.A.label) && p.includes(d.choices.B.label));
    for (const o of DECISIONS.filter((x) => x.id !== d.id)) assert.ok(!p.includes(o.question));
    assert.doesNotMatch(p, /isSafe|Tercih edilen/);
  }
});
test('geçersiz istekleri reddeder', () => {
  for (const bad of [null, {}, { ...req(), decisionId: 4 }, { ...req(), message: '  ' }, { ...req(), message: 'x'.repeat(301) }, { ...req(), level: 'toString' }]) assert.equal(parseRequest(bad), null);
});
test('güvenli seçeneklerin harfi sabit değildir: A, B, A', () => {
  assert.equal(DECISIONS.map((d) => (isSafeChoice(d, 'A') ? 'A' : 'B')).join(''), 'ABA');
});
