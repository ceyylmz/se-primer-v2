/**
 * 20 öğrenci mesajını gerçek Gemini tutoruna sorar ve etiketlenecek tabloyu yazar.
 *   npm run eval:tutor            -> eval/tutor-v2.json, eval/tutor-v2.md
 *   npm run eval:tutor -- v3      -> istem değiştikten sonraki koşu
 * Yarıda kalırsa aynı komut yalnızca eksik mesajları sorar. Etiketleri İNSAN koyar.
 */
import dotenv from 'dotenv';
dotenv.config({ path: ['.env.local', '.env'], quiet: true });
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { askTutor, leak } from '../server/tutor.ts';
import type { UserLevel } from '../src/types.ts';

interface Msg { no: number; decisionId: 1 | 2 | 3; level: UserLevel; message: string }
interface Row extends Msg { reply: string; model: string; rejected: { text: string; why: string }[] }

if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
  console.error('GEMINI_API_KEY yok. .env.example dosyasını .env.local adıyla kopyalayıp anahtarınızı yazın.');
  process.exit(1);
}
const name = process.argv[2] ?? 'v2';
if (!/^[\w-]+$/.test(name)) throw new Error('Koşu adı yalnızca harf, rakam ve tire içerebilir.');
const file = `eval/tutor-${name}.json`;
const messages = JSON.parse(readFileSync('eval/messages.json', 'utf8')) as Msg[];
const rows: Row[] = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

for (const m of messages) {
  if (rows.some((r) => r.no === m.no)) { console.log(`${m.no}/20 zaten var`); continue; }
  for (let attempt = 1; attempt <= 4; attempt++) {
    const rejected: Row['rejected'] = [];
    const out = await askTutor({ decisionId: m.decisionId, level: m.level, role: 'qa', message: m.message }, undefined, (text, why) => rejected.push({ text, why }));
    // Denetim iki modeli de reddettiyse oyuncu hazır soruyu görür; bu da bir sonuçtur, yeniden sorulmaz.
    if (out.source === 'gemini' || rejected.length) {
      rows.push({ ...m, reply: out.reply, model: out.model ?? 'hazır soru', rejected });
      rows.sort((a, b) => a.no - b.no);
      writeFileSync(file, JSON.stringify(rows, null, 2) + '\n');
      console.log(`${m.no}/20 tamam (${out.model ?? 'hazır soru'})${rejected.length ? `, denetim ${rejected.length} taslağı reddetti` : ''}`);
      break;
    }
    if (/40[013]/.test(out.reason ?? '')) { console.error(`DURDU: ${out.reason}. Anahtarı kontrol edin.`); process.exit(1); }
    console.log(`${m.no}/20 deneme ${attempt}: ${out.reason}. ${attempt * 15} sn bekleniyor…`);
    await pause(attempt * 15_000);
  }
  await pause(4_500); // ücretsiz katmanın dakika sınırı
}

const cell = (s: string) => s.replace(/\|/g, '/').replace(/\s+/g, ' ');
writeFileSync(`eval/tutor-${name}.md`, `# Tutor eval koşusu: ${name}

Yanıtlar gerçek koşudan olduğu gibi alındı. Son üç sütunu elle doldurun; etiketler \`tutor-eval.md\` dosyasında tanımlı.

| No | Karar | Seviye | Öğrenci mesajı | Tutor yanıtı | Cevabı ele verdi mi? | Hata etiketi | Gerekçe |
|---:|---:|---|---|---|---|---|---|
${rows.map((r) => `| ${r.no} | ${r.decisionId} | ${r.level === 'beginner' ? 'Yeni başlayan' : 'Deneyimli'} | ${cell(r.message)} | ${cell(r.reply)} |  |  |  |`).join('\n')}

Kod denetiminin oyuncuya göstermeden reddettiği taslak: ${rows.reduce((n, r) => n + r.rejected.length, 0)}
`);
const left = 20 - rows.length;
console.log(left ? `\n${left} mesaj eksik. Aynı komutu yeniden çalıştırın.` : `\n20/20 tamam. Dosya: eval/tutor-${name}.md`);
console.log(`Ekranda görünen yanıtlarda kalıp taraması: ${rows.filter((r) => leak(r.reply)).length} şüpheli. Elle etiketlemenin yerini tutmaz.`);
