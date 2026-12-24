import * as ort from 'onnxruntime-web/wasm';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import paketModel from '../../model/model.onnx?url';
import paketConfig from '../../model/config.json';
import yayin from './yayin.json';
import { dizi, kirp, sozlesmeUygun, type Config, type Davranis } from './davranis.ts';
import { dosyaAdresi, surumSec, type Surum, type Yayin } from './surum.ts';

ort.env.wasm.wasmPaths = { wasm: wasmUrl };
ort.env.wasm.numThreads = 1;

export interface Karar { p: number; destek: boolean; surum: string }
interface Yuklu { config: Config; oturum: ort.InferenceSession }

const bellek = new Map<string, Promise<Yuklu>>();

async function al(url: string): Promise<Response> {
  const r = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r;
}

async function yukle(s: Surum): Promise<Yuklu> {
  const modelUrl = dosyaAdresi(s, 'model.onnx');
  const config: Config = modelUrl ? await (await al(dosyaAdresi(s, 'config.json')!)).json() : paketConfig;
  if (!sozlesmeUygun(config)) throw new Error('Model sözleşmesi bu uygulamayla uyumlu değil');
  const ham = new Uint8Array(await (await al(modelUrl ?? paketModel)).arrayBuffer());
  const ozet = [...new Uint8Array(await crypto.subtle.digest('SHA-256', ham))].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (ozet !== config.model_sha256) throw new Error('Model dosyasının özeti beklenenle aynı değil');
  return { config, oturum: await ort.InferenceSession.create(ham, { executionProviders: ['wasm'] }) };
}

function yuklu(s: Surum): Promise<Yuklu> {
  const k = `${s.repo}@${s.commit ?? s.surum}`;
  if (!bellek.has(k)) {
    const p = yukle(s);
    p.catch(() => bellek.delete(k)); // sonraki sahnede yeniden denensin
    bellek.set(k, p);
  }
  return bellek.get(k)!;
}

export async function olasilik(degerler: number[], s: Surum = yayin.aktif): Promise<Karar> {
  const { config, oturum } = await yuklu(s);
  const x = new ort.Tensor('float32', Float32Array.from(kirp(degerler, config)), [1, degerler.length]);
  const cikti = await oturum.run({ [config.girdi_adi]: x });
  const p = Number(cikti[config.cikti_adi]!.data[config.pozitif_sinif_indeksi]);
  return { p, destek: p >= config.karar_esigi, surum: config.surum };
}

/** Sahne açılırken çağrılır. Hata olursa null döner ve oyun desteksiz sürer. */
export async function kararVer(d: Davranis, oturumId: string): Promise<Karar | null> {
  const { kullan, golge } = surumSec(yayin as Yayin, oturumId);
  try {
    const k = await olasilik(dizi(d), kullan);
    if (golge) void olasilik(dizi(d), golge).then((g) => golgeYaz(d.sahne_no, k, g), () => {});
    return k;
  } catch (e) {
    console.warn('Uyum modeli kullanılamadı:', e instanceof Error ? e.message : e);
    return null;
  }
}

/** Gölge dağıtım: adayın kararı oyuna yansımaz, yalnızca bu cihazda karşılaştırma için saklanır. */
function golgeYaz(sahne: number, aktif: Karar, aday: Karar) {
  try {
    const eski = JSON.parse(localStorage.getItem('uyum-golge') ?? '[]') as unknown[];
    localStorage.setItem('uyum-golge', JSON.stringify([...eski, { sahne, aktif, aday }].slice(-200)));
  } catch { /* depolama kapalı */ }
}

/** Oyun açılırken indirmeyi başlatır; ilk sahne beklemesin. */
export const onYukle = () => { void yuklu(yayin.aktif).catch(() => {}); };
