import { ADLAR, dizi, type Davranis } from './davranis.ts';

/** Veri toplama modu (/?veri=1). Kayıtlar yalnızca bu tarayıcıda durur; dosyayı katılımcı kendisi indirir. */
export const SUTUNLAR = ['oturum_id', 'katilimci_id', ...ADLAR, 'riskli_secti', 'kaynak'];
export interface Satir { oturum_id: string; katilimci_id: string; davranis: Davranis; riskli_secti: 0 | 1 }

const hex = (n: number) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const yeniOturum = () => `g-${hex(6)}`;
export const yeniKatilimci = () => `k-${hex(3)}`;

export function csv(satirlar: Satir[]): string {
  const govde = satirlar.map((s) => [s.oturum_id, s.katilimci_id, ...dizi(s.davranis).map((v) => Math.round(v * 10) / 10), s.riskli_secti, 'gercek'].join(','));
  return [SUTUNLAR.join(','), ...govde].join('\n') + '\n';
}

/** Üç kararı da tamamlanan oturumlar. */
export function tamOturumlar(satirlar: Satir[]): Satir[] {
  const say = new Map<string, number>();
  for (const s of satirlar) say.set(s.oturum_id, (say.get(s.oturum_id) ?? 0) + 1);
  return satirlar.filter((s) => say.get(s.oturum_id) === 3);
}

/** İki kararının ortalaması 3 saniyenin altındaysa oyuncu sahneyi okumamıştır. Aynı kural veri_ekle.py içinde de var. */
export const EN_AZ_ORTALAMA_SN = 3;
export function okunmusOturumlar(satirlar: Satir[]): Satir[] {
  const sure = new Map<string, number>();
  for (const s of satirlar) if (s.davranis.sahne_no > 1) sure.set(s.oturum_id, (sure.get(s.oturum_id) ?? 0) + s.davranis.onceki_sure_sn);
  return satirlar.filter((s) => (sure.get(s.oturum_id) ?? 0) / 2 >= EN_AZ_ORTALAMA_SN);
}

export function oku<T>(anahtar: string, yoksa: T): T {
  try { return JSON.parse(localStorage.getItem(anahtar) ?? 'null') ?? yoksa; } catch { return yoksa; }
}
export function yaz(anahtar: string, deger: unknown) {
  try { localStorage.setItem(anahtar, JSON.stringify(deger)); } catch { /* depolama kapalı */ }
}
