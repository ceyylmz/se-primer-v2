import config from '../../model/config.json' with { type: 'json' };

/** Modelin gördüğü davranış. Ad, sıra ve sınırlar model/config.json sözleşmesinden gelir. */
export interface Davranis {
  seviye: number;
  sahne_no: number;
  tekrar_no: number;
  onceki_sure_sn: number;
  gidip_gelme: number;
  onceki_riskli_sayisi: number;
  ipucu_sayisi: number;
}
export type Config = Pick<typeof config, 'surum' | 'model_sha256' | 'girdi_adi' | 'cikti_adi' | 'pozitif_sinif_indeksi' | 'ozellikler' | 'karar_esigi'>;

export const ADLAR: (keyof Davranis)[] = ['seviye', 'sahne_no', 'tekrar_no', 'onceki_sure_sn', 'gidip_gelme', 'onceki_riskli_sayisi', 'ipucu_sayisi'];

/** Uygulama yalnızca tanıdığı sözleşmeyle çalışır: özellik adı veya sırası değiştiyse model kullanılmaz. */
export function sozlesmeUygun(c: Config): boolean {
  return Array.isArray(c?.ozellikler) && c.ozellikler.length === ADLAR.length && c.ozellikler.every((o, i) => o.ad === ADLAR[i])
    && c.karar_esigi > 0 && c.karar_esigi < 1 && /^[0-9a-f]{64}$/.test(c.model_sha256);
}

/** Eğitimdeki kırpmanın aynısı. */
export const kirp = (degerler: number[], c: Config) => degerler.map((v, i) => Math.min(Math.max(v, c.ozellikler[i]!.min), c.ozellikler[i]!.max));
export const dizi = (d: Davranis): number[] => ADLAR.map((a) => d[a]);

/** A, B, A gibi bir gezinme 1 gidip gelme sayılır: aynı seçeneğe geri dönüş. */
export class Tereddut {
  private son: string | null = null;
  private gorulen = new Set<string>();
  sayi = 0;
  bak(secenek: string) {
    if (secenek === this.son) return;
    if (this.gorulen.has(secenek)) this.sayi++;
    this.gorulen.add(secenek);
    this.son = secenek;
  }
}
