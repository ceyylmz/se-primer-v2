"""
Modeli eğitir, ölçer ve kabul eşiğini geçerse model/ klasörüne paketler.
    python train.py                              v2.0: gerçek + sentetik veri, en az 15 gerçek oturum ister
    python train.py --surum 1.0 --yalniz-sentetik  ilk taban sürüm
Eşikler spec.md bölüm 18'de, eğitimden önce yazıldı.
"""
import argparse
import hashlib
import json
import sys
import tempfile
from pathlib import Path

import numpy as np
import onnxruntime as ort
import pandas as pd
from skl2onnx import to_onnx
from skl2onnx.common.data_types import FloatTensorType
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score, roc_auc_score
from sklearn.model_selection import GroupKFold, GroupShuffleSplit, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from ozellikler import ADLAR, OZELLIKLER

TOHUM = 42
MIN_AUC, MIN_DUYARLILIK, HEDEF_DUYARLILIK, MIN_GERCEK, PARITE = 0.70, 0.65, 0.70, 15, 1e-4
CSV, CIKTI, PARITE_JSON = Path("data/oturumlar.csv"), Path("model"), Path("tests/parite.json")
ALT = np.array([o[1] for o in OZELLIKLER], dtype=float)
UST = np.array([o[2] for o in OZELLIKLER], dtype=float)

# Parite için sabit girdiler: sakin oyuncu, aceleci oyuncu, uçlar ve ortalar.
REFERANS = [
    [0, 2, 0, 45.0, 0, 0, 0],
    [0, 2, 0, 2.0, 5, 1, 0],
    [1, 3, 3, 12.5, 1, 2, 1],
    [0, 1, 0, 0.0, 0, 0, 0],
    [1, 3, 5, 120.0, 10, 2, 5],
]


def girdi(df: pd.DataFrame) -> np.ndarray:
    return np.clip(df[ADLAR].to_numpy(dtype=float), ALT, UST)


def yeni_model():
    return make_pipeline(StandardScaler(), LogisticRegression(C=1.0, max_iter=1000, random_state=TOHUM))


def esik_sec(y, p) -> float:
    """Eğitim katlarında riskli kararların en az %70'ini yakalayan en yüksek eşik."""
    uygun = [t for t in np.round(np.arange(0.05, 0.96, 0.01), 2) if recall_score(y, p >= t) >= HEDEF_DUYARLILIK]
    return float(max(uygun))


def olc(y, p, esik, seviye) -> dict:
    kural = seviye == 0
    return {
        "satir": int(len(y)), "riskli_orani": round(float(np.mean(y)), 4),
        "roc_auc": round(float(roc_auc_score(y, p)), 4) if len(set(y)) == 2 else None,
        "duyarlilik": round(float(recall_score(y, p >= esik, zero_division=0)), 4),
        "kesinlik": round(float(precision_score(y, p >= esik, zero_division=0)), 4),
        "destek_orani": round(float(np.mean(p >= esik)), 4),
        "v1_kurali_kesinlik": round(float(precision_score(y, kural, zero_division=0)), 4),
        "v1_kurali_duyarlilik": round(float(recall_score(y, kural, zero_division=0)), 4),
    }


def onnx_aktar(model, X) -> bytes:
    """Dışa aktarır ve ONNX çıktısının sklearn ile farkını denetler."""
    onx = to_onnx(model, initial_types=[("girdi", FloatTensorType([None, len(ADLAR)]))],
                  options={"zipmap": False}, target_opset=17)
    ham = onx.SerializeToString()
    fark = float(np.abs(onnx_olasilik(ham, X) - model.predict_proba(X)[:, 1]).max())
    if fark > PARITE:
        sys.exit(f"DURDU: ONNX ile sklearn farkı {fark:.2e}, sınır {PARITE}")
    print(f"ONNX ile sklearn arasındaki en büyük fark: {fark:.1e}")
    return ham


def onnx_olasilik(ham: bytes, X) -> np.ndarray:
    o = ort.InferenceSession(ham, providers=["CPUExecutionProvider"])
    return o.run(["probabilities"], {"girdi": np.asarray(X, dtype=np.float32)})[0][:, 1]


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--surum", default="2.0")
    a.add_argument("--yalniz-sentetik", action="store_true")
    a = a.parse_args()

    df = pd.read_csv(CSV)
    gercek = df[df.kaynak == "gercek"]
    n_gercek = gercek.oturum_id.nunique()
    if a.yalniz_sentetik:
        if a.surum != "1.0":
            sys.exit("DURDU: yalnız sentetik veriyle sadece 1.0 taban sürümü eğitilir.")
        df = df[df.kaynak == "sentetik"].reset_index(drop=True)
    elif n_gercek < MIN_GERCEK:
        sys.exit(f"DURDU: v2 için en az {MIN_GERCEK} gerçek oturum gerekli, {n_gercek} var. "
                 "Oyunu /?veri=1 adresinden oynatıp veri_ekle.py ile ekleyin.")

    X, y, grup = girdi(df), df.riskli_secti.to_numpy(), df.oturum_id.to_numpy()
    egit, test = next(GroupShuffleSplit(1, test_size=0.25, random_state=TOHUM).split(X, y, grup))
    p_kat = cross_val_predict(yeni_model(), X[egit], y[egit], groups=grup[egit], cv=GroupKFold(5), method="predict_proba")[:, 1]
    esik = esik_sec(y[egit], p_kat)
    model = yeni_model().fit(X[egit], y[egit])
    m = olc(y[test], model.predict_proba(X[test])[:, 1], esik, X[test][:, 0])
    print(f"Karar eşiği (eğitim bölümünden): {esik}")
    print("Test:", json.dumps(m, ensure_ascii=False))

    m_gercek = None
    if not a.yalniz_sentetik:
        # Her gerçek katılımcı, kendisinin hiç bulunmadığı veriyle eğitilen modelle ölçülür.
        p = np.zeros(len(df))
        for k in gercek.katilimci_id.unique():
            d = (df.katilimci_id == k).to_numpy()
            p[d] = yeni_model().fit(X[~d], y[~d]).predict_proba(X[d])[:, 1]
        g = (df.kaynak == "gercek").to_numpy()
        m_gercek = olc(y[g], p[g], esik, X[g][:, 0])
        print("Gerçek oturumlar (katılımcı dışarıda bırakarak):", json.dumps(m_gercek, ensure_ascii=False))

    hatalar = []
    if m["roc_auc"] is None or m["roc_auc"] < MIN_AUC:
        hatalar.append(f"ROC AUC {m['roc_auc']} < {MIN_AUC}")
    if m["duyarlilik"] < MIN_DUYARLILIK:
        hatalar.append(f"duyarlılık {m['duyarlilik']} < {MIN_DUYARLILIK}")
    if m["kesinlik"] <= m["v1_kurali_kesinlik"]:
        hatalar.append(f"kesinlik {m['kesinlik']}, v1 kuralından ({m['v1_kurali_kesinlik']}) yüksek değil")
    if hatalar:
        sys.exit("DURDU: kabul eşiği sağlanmadı, model/ değiştirilmedi. " + "; ".join(hatalar))

    ham = onnx_aktar(model, X)
    config = {
        "ad": "se-primer-uyum", "surum": a.surum, "gorev": "Oyuncunun bu sahnede riskli seçeneği seçme olasılığı",
        "model_sha256": hashlib.sha256(ham).hexdigest(),
        "girdi_adi": "girdi", "cikti_adi": "probabilities", "pozitif_sinif_indeksi": 1,
        "ozellikler": [{"ad": ad, "min": lo, "max": hi, "aciklama": ac} for ad, lo, hi, ac in OZELLIKLER],
        "siniflar": ["guvenli", "riskli"], "karar_esigi": esik,
        "kabul": {"min_roc_auc": MIN_AUC, "min_duyarlilik": MIN_DUYARLILIK, "kesinlik": "v1 kuralından yüksek"},
        "metrikler": {"test": m, "gercek": m_gercek},
        "veri": {"sentetik_oturum": int(df[df.kaynak == "sentetik"].oturum_id.nunique()),
                 "gercek_oturum": 0 if a.yalniz_sentetik else int(n_gercek),
                 "gercek_katilimci": 0 if a.yalniz_sentetik else int(gercek.katilimci_id.nunique()),
                 "csv_sha256": hashlib.sha256(CSV.read_bytes().replace(b"\r\n", b"\n")).hexdigest()},
        "tohum": TOHUM, "parite_toleransi": PARITE,
    }
    CIKTI.mkdir(exist_ok=True)
    (CIKTI / "model.onnx").write_bytes(ham)
    yaz(CIKTI / "config.json", config)
    (CIKTI / "README.md").write_text(kart(config), encoding="utf-8", newline="\n")
    yaz(PARITE_JSON, {"surum": a.surum, "tolerans": PARITE, "ornekler": [
        {"girdi": g, "p": round(float(p), 8)} for g, p in zip(REFERANS, onnx_olasilik(ham, np.clip(REFERANS, ALT, UST)))]})
    print(f"TAMAM: v{a.surum} model/ klasörüne yazıldı ({len(ham)} bayt)")


def tr(x) -> str:
    return "ölçülemedi" if x is None else f"{x:.2f}".replace(".", ",")


def kart(c: dict) -> str:
    """Model kartı (Mitchell vd., 2019). Sayılar config.json'dan yazılır, elle güncellenmez."""
    t, g, v = c["metrikler"]["test"], c["metrikler"]["gercek"], c["veri"]
    satir = lambda ad, m: f"| {ad} | {m['satir']} | {tr(m['roc_auc'])} | {tr(m['duyarlilik'])} | {tr(m['kesinlik'])} | {tr(m['v1_kurali_kesinlik'])} | {tr(m['destek_orani'])} |\n"
    tablo = satir("Test bölümü", t) + (satir("Yalnız gerçek oturumlar", g) if g else "")
    if g:
        gercek_notu = (f"Gerçek oturumlar {v['gercek_katilimci']} kişiden geldi. Her kişi, kendi verisi eğitimden çıkarılarak ölçüldü. "
                       "Bu kadar az kişiyle bulunan değerler kesin değildir; yalnızca yön gösterir.")
    else:
        gercek_notu = ("**Bu sürümde gerçek kullanıcı verisi yoktur.** Metrikler, modelin bizim yazdığımız sentetik kuralı ne kadar "
                       "geri bulduğunu gösterir; gerçek oyuncularda başarısını göstermez.")
    ozellik = "\n".join(f"| `{o['ad']}` | {o['min']}–{o['max']} | {o['aciklama']} |" for o in c["ozellikler"])
    return f"""---
language: tr
library_name: onnx
pipeline_tag: tabular-classification
tags: [onnx, sklearn, logistic-regression, education]
---

# SE Primer uyum modeli v{c['surum']}

## Amaç

SE Primer adlı eğitim oyununda, oyuncunun **birazdan göreceği kararda riskli seçeneği seçme olasılığını** tahmin eder. Olasılık {tr(c['karar_esigi'])} veya üstüyse oyun o sahnede destek açar: bir soru kartı, süreli oyuncuya 20 saniye ve sade anlatım.

Tür: standartlaştırma + lojistik regresyon (scikit-learn), ONNX'e aktarıldı. Dosyalar: `model.onnx`, `config.json` (sözleşme).

## Girdiler

| Özellik (bu sırayla) | Aralık | Anlamı |
|---|---|---|
{ozellik}

Değerler modele verilmeden önce aralığa kırpılır. Çıktı `probabilities`, ikinci sütun riskli olasılığıdır.

## Veri

{v['sentetik_oturum']} sentetik ve {v['gercek_oturum']} gerçek oturum; her oturum 3 karardır. Sentetik veri, tohumu {c['tohum']} olan `sentetik.py` ile üretildi ve kuralı bizim varsayımımızdır. Kişisel veri yoktur.

## Metrikler

| | Karar sayısı | ROC AUC | Duyarlılık | Kesinlik | v1 kuralının kesinliği | Destek açılma oranı |
|---|--:|--:|--:|--:|--:|--:|
{tablo}
Kabul eşiği eğitimden önce yazıldı: ROC AUC en az {tr(c['kabul']['min_roc_auc'])}, duyarlılık en az {tr(c['kabul']['min_duyarlilik'])}, kesinlik v1 kuralından yüksek.

{gercek_notu}

## Sınırlar

- Test bölümünün çoğu sentetiktir. Yüksek bir değer, gerçek oyuncuları iyi tahmin ettiği anlamına gelmez.
- Desteklerin yaklaşık {round((1 - t['kesinlik']) * 100)}/100'ü, güvenli seçecek oyuncuya açılır. Destek zararsız olduğu için kaçırmak yerine fazla açmak tercih edildi.
- `gidip_gelme` fare ve klavyede ölçülür; dokunmatik ekranda çoğunlukla 0'dır. Telefondaki oyuncunun tereddüdü eksik görülür.
- Tek senaryo ve üç kararla eğitildi; başka senaryoya taşınamaz.

## Kullanılmaması gereken durumlar

- Öğrenciye not vermek, onu sıralamak veya işe alım
- Bir kişinin bilgisi, dikkati ya da kişiliği hakkında sonuç çıkarmak
- Gerçek olay yönetimi veya sağlıkla ilgili kararlar
"""


def yaz(yol: Path, veri) -> None:
    yol.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
