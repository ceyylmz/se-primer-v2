"""
Test kahini (oracle): model.onnx dosyasını Python'da çalıştırır, tests/parite.json ile karşılaştırır.
    python tests/parite.py                       repodaki model
    python tests/parite.py --yayin               Hugging Face'teki, commit'e sabitlenmiş model
    python tests/parite.py --sunucu http://...   sunucudaki tüketici (bonus)
"""
import argparse
import hashlib
import json
import sys
import urllib.request
from pathlib import Path

import numpy as np
import onnxruntime as ort

KOK = Path(__file__).resolve().parent.parent


def json_oku(yol: str) -> dict:
    return json.loads((KOK / yol).read_text(encoding="utf-8"))


def indir(url: str, veri: bytes | None = None) -> bytes:
    istek = urllib.request.Request(url, data=veri, headers={"Content-Type": "application/json"} if veri else {})
    with urllib.request.urlopen(istek, timeout=90) as r:
        return r.read()


def calistir(ham: bytes, config: dict, girdiler) -> np.ndarray:
    if hashlib.sha256(ham).hexdigest() != config["model_sha256"]:
        sys.exit("HATA: model özeti config.json ile uyuşmuyor")
    alt, ust = ([o[k] for o in config["ozellikler"]] for k in ("min", "max"))
    x = np.clip(np.array(girdiler, dtype=float), alt, ust).astype(np.float32)
    o = ort.InferenceSession(ham, providers=["CPUExecutionProvider"])
    return o.run([config["cikti_adi"]], {config["girdi_adi"]: x})[0][:, config["pozitif_sinif_indeksi"]]


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--yayin", action="store_true")
    a.add_argument("--sunucu")
    a = a.parse_args()
    parite = json_oku("tests/parite.json")
    girdiler = [o["girdi"] for o in parite["ornekler"]]
    if a.sunucu:
        ciktilar = [json.loads(indir(a.sunucu.rstrip("/") + "/tahmin", json.dumps({"girdi": g}).encode()))["p"] for g in girdiler]
    elif a.yayin:
        s = json_oku("src/uyum/yayin.json")["aktif"]
        if not s["commit"]:
            sys.exit("HATA: henüz yayınlanmış sürüm yok (python yayinla.py)")
        kok = f"https://huggingface.co/{s['repo']}/resolve/{s['commit']}/"
        ciktilar = calistir(indir(kok + "model.onnx"), json.loads(indir(kok + "config.json")), girdiler)
    else:
        ciktilar = calistir((KOK / "model/model.onnx").read_bytes(), json_oku("model/config.json"), girdiler)
    hata = False
    for i, (o, p) in enumerate(zip(parite["ornekler"], ciktilar), 1):
        fark = abs(o["p"] - float(p))
        hata |= not fark < parite["tolerans"]
        print(f"{i}  beklenen {o['p']:.8f}  bulunan {float(p):.8f}  fark {fark:.1e}  {'TAMAM' if fark < parite['tolerans'] else 'HATA'}")
    sys.exit(1 if hata else 0)


if __name__ == "__main__":
    main()
