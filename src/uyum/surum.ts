export interface Surum { surum: string; repo: string | null; commit: string | null }
export interface Yayin {
  aktif: Surum;
  onceki: Surum | null;
  aday: Surum | null;
  /** tam: herkes aktif. golge: aday sessizce çalışır. kanarya: oturumların bir bölümü adayı kullanır. */
  mod: string;
  kanarya_yuzde: number;
}

/** Aynı oturum her zaman aynı gruba düşer (FNV-1a). */
export function dilim(oturumId: string): number {
  let h = 0x811c9dc5;
  for (const ch of oturumId) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h % 100;
}

export function surumSec(y: Yayin, oturumId: string): { kullan: Surum; golge: Surum | null } {
  if (y.aday && y.mod === 'kanarya' && dilim(oturumId) < y.kanarya_yuzde) return { kullan: y.aday, golge: null };
  return { kullan: y.aktif, golge: y.aday && y.mod === 'golge' ? y.aday : null };
}

/** main dalından değil, 40 haneli commit'e sabitlenmiş adresten indirilir. Henüz yayın yoksa null: pakettekini kullan. */
export function dosyaAdresi(s: Surum, dosya: 'model.onnx' | 'config.json'): string | null {
  if (!s.repo || !s.commit) return null;
  if (!/^[0-9a-f]{40}$/.test(s.commit) || !/^[\w.-]+\/[\w.-]+$/.test(s.repo)) throw new Error('Geçersiz sürüm sabiti');
  return `https://huggingface.co/${s.repo}/resolve/${s.commit}/${dosya}`;
}
