"""
Sentetik oturum üretir ve data/oturumlar.csv içindeki sentetik satırları yeniler. Gerçek satırlara dokunmaz.
    python sentetik.py            (varsayılan: 400 oturum, tohum 42)

Kural BİZİM VARSAYIMIMIZDIR, ölçülmüş bir gerçek değildir. Her oyuncunun gizli bir "yatkınlık" değeri vardır;
yatkın oyuncu daha hızlı karar verir, daha çok gidip gelir ve daha çok riskli seçim yapar.
"""
import argparse
from pathlib import Path
import numpy as np
import pandas as pd
from ozellikler import SUTUNLAR

CSV = Path("data/oturumlar.csv")


def uret(oturum: int, tohum: int) -> pd.DataFrame:
    r = np.random.default_rng(tohum)
    satirlar = []
    for i in range(oturum):
        yatkinlik = r.normal()
        seviye = int(r.random() < 0.45)
        tekrar = int(min(r.geometric(0.6) - 1, 5))
        riskli, ipucu = 0, 0
        for sahne in (1, 2, 3):
            sure = float(np.clip(r.lognormal(3.0 - 0.45 * yatkinlik - 0.25 * seviye - 0.12 * tekrar, 0.5), 0.5, 120))
            gidip = int(min(r.poisson(np.exp(0.1 + 0.45 * yatkinlik - 0.15 * tekrar)), 10))
            if sahne > 1:
                ipucu = min(ipucu + int(r.random() < 0.22), 5)
            logit = (-0.55 + 1.0 * yatkinlik - 0.35 * seviye - 0.45 * tekrar + [0.0, 0.25, -0.1][sahne - 1]
                     + 0.45 * riskli - 0.35 * ipucu + 0.12 * gidip - 0.012 * (sure - 20))
            secim = int(r.random() < 1 / (1 + np.exp(-logit)))
            satirlar.append([f"s{i:04d}", f"sk{i:04d}", seviye, sahne, tekrar, round(sure, 1), gidip, riskli, ipucu, secim, "sentetik"])
            riskli = min(riskli + secim, 2)
    return pd.DataFrame(satirlar, columns=SUTUNLAR)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--oturum", type=int, default=400)
    p.add_argument("--tohum", type=int, default=42)
    a = p.parse_args()
    parcalar = [uret(a.oturum, a.tohum)]
    if CSV.exists():
        eski = pd.read_csv(CSV)
        gercek = eski[eski.kaynak == "gercek"]
        if len(gercek):
            parcalar.append(gercek)
    df = pd.concat(parcalar, ignore_index=True)
    CSV.parent.mkdir(exist_ok=True)
    df.to_csv(CSV, index=False, lineterminator="\n")
    print(df.groupby("kaynak").oturum_id.nunique().rename("oturum").to_string())
