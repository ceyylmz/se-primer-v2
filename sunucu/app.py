"""Bonus tüketici: aynı model.onnx, FastAPI ile sunucuda. Repodaki model/ klasörünü kullanır."""
import hashlib
import json
from pathlib import Path

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI
from pydantic import BaseModel, Field

MODEL = Path(__file__).resolve().parent.parent / "model"
config = json.loads((MODEL / "config.json").read_text(encoding="utf-8"))
ham = (MODEL / "model.onnx").read_bytes()
if hashlib.sha256(ham).hexdigest() != config["model_sha256"]:
    raise RuntimeError("Model özeti config.json ile uyuşmuyor")
oturum = ort.InferenceSession(ham, providers=["CPUExecutionProvider"])
ALT, UST = ([o[k] for o in config["ozellikler"]] for k in ("min", "max"))
N = len(config["ozellikler"])

app = FastAPI(title="SE Primer uyum modeli", version=config["surum"])


class Istek(BaseModel):
    girdi: list[float] = Field(min_length=N, max_length=N, description=", ".join(o["ad"] for o in config["ozellikler"]))


@app.get("/")
def durum():
    return {"surum": config["surum"], "model_sha256": config["model_sha256"]}


@app.post("/tahmin")
def tahmin(i: Istek):
    x = np.clip(np.array([i.girdi], dtype=float), ALT, UST).astype(np.float32)
    p = float(oturum.run([config["cikti_adi"]], {config["girdi_adi"]: x})[0][0, config["pozitif_sinif_indeksi"]])
    return {"p": p, "destek": p >= config["karar_esigi"], "surum": config["surum"]}
