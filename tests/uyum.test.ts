import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADLAR, kirp, sozlesmeUygun, Tereddut, type Config } from '../src/uyum/davranis.ts';
import { dilim, dosyaAdresi, surumSec, type Yayin } from '../src/uyum/surum.ts';
import { csv, SUTUNLAR, tamOturumlar, okunmusOturumlar, yeniKatilimci, yeniOturum, type Satir } from '../src/uyum/kayit.ts';

const config = JSON.parse(readFileSync('model/config.json', 'utf8')) as Config;
const c = (n: string) => n.repeat(40);
const v1 = { surum: '1.0', repo: 'a/b', commit: c('1') }, v2 = { surum: '2.0', repo: 'a/b', commit: c('2') };
const yayin = (x: Partial<Yayin>): Yayin => ({ aktif: v1, onceki: null, aday: v2, mod: 'tam', kanarya_yuzde: 0, ...x });

test('sözleşme: uygulama ile config.json aynı özellikleri aynı sırada kullanır', () => {
  assert.ok(sozlesmeUygun(config));
  assert.ok(!sozlesmeUygun({ ...config, ozellikler: [...config.ozellikler].reverse() }));
  assert.ok(!sozlesmeUygun({ ...config, model_sha256: 'x' }));
  assert.deepEqual(kirp([9, 0, 99, -5, 50, 7, 1], config), [1, 1, 5, 0, 10, 2, 1]);
});
test('model adresi commit’e sabitlenir, main kabul edilmez', () => {
  assert.equal(dosyaAdresi(v1, 'model.onnx'), `https://huggingface.co/a/b/resolve/${c('1')}/model.onnx`);
  assert.throws(() => dosyaAdresi({ ...v1, commit: 'main' }, 'model.onnx'));
  assert.equal(dosyaAdresi({ surum: '1.0', repo: null, commit: null }, 'model.onnx'), null);
});
test('gölge dağıtımda oyuncu her zaman aktif sürümü görür', () => {
  for (let i = 0; i < 50; i++) assert.deepEqual(surumSec(yayin({ mod: 'golge' }), `g-${i}`), { kullan: v1, golge: v2 });
});
test('kanarya oturumların yaklaşık %5’ini adaya ayırır ve kararlıdır', () => {
  const y = yayin({ mod: 'kanarya', kanarya_yuzde: 5 }), ids = Array.from({ length: 4000 }, () => yeniOturum());
  const oran = ids.filter((i) => surumSec(y, i).kullan === v2).length / ids.length;
  assert.ok(oran > 0.03 && oran < 0.07, String(oran));
  assert.ok(ids.every((i) => dilim(i) === dilim(i)));
});
test('tereddüt: yalnızca aynı seçeneğe geri dönüş sayılır', () => {
  const t = new Tereddut();
  for (const s of ['A', 'A', 'B']) t.bak(s);
  assert.equal(t.sayi, 0);
  for (const s of ['A', 'B']) t.bak(s);
  assert.equal(t.sayi, 2);
});
test('CSV: rastgele kimlik, doğru sütunlar, yarım oturum dışarıda', () => {
  const satir = (id: string, sahne: number): Satir => ({ oturum_id: id, katilimci_id: yeniKatilimci(), riskli_secti: 0,
    davranis: { seviye: 0, sahne_no: sahne, tekrar_no: 0, onceki_sure_sn: 1.234, gidip_gelme: 0, onceki_riskli_sayisi: 0, ipucu_sayisi: 0 } });
  const a = yeniOturum(), b = yeniOturum();
  const cikti = csv(tamOturumlar([satir(a, 1), satir(a, 2), satir(a, 3), satir(b, 1)])).trim().split('\n');
  assert.equal(cikti.length, 4);
  assert.equal(cikti[0], ['oturum_id', 'katilimci_id', ...ADLAR, 'riskli_secti', 'kaynak'].join(','));
  assert.match(cikti[1]!, /^g-[0-9a-f]{12},k-[0-9a-f]{6},0,1,0,1\.2,0,0,0,0,gercek$/);
  assert.equal(SUTUNLAR.length, 11);
});
test('okunmadan geçilen oturum sayılmaz', () => {
  const satir = (id: string, sahne: number, sure: number): Satir => ({ oturum_id: id, katilimci_id: 'k-000000', riskli_secti: 0,
    davranis: { seviye: 0, sahne_no: sahne, tekrar_no: 0, onceki_sure_sn: sure, gidip_gelme: 0, onceki_riskli_sayisi: 0, ipucu_sayisi: 0 } });
  // 1. sahnedeki süre giriş ekranına aittir; uzun olması oturumu geçerli yapmaz.
  const hizli = [satir('h', 1, 60), satir('h', 2, 0.5), satir('h', 3, 0.6)];
  const yavas = [satir('y', 1, 2), satir('y', 2, 9), satir('y', 3, 4)];
  assert.deepEqual([...new Set(okunmusOturumlar([...hizli, ...yavas]).map((s) => s.oturum_id))], ['y']);
});
