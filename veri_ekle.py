"""
Oyunun veri toplama modundan inen dosyaları data/oturumlar.csv dosyasına ekler.
    python veri_ekle.py indirilen1.csv indirilen2.csv
Yalnızca beklenen sütunları ve değer aralıklarını kabul eder; aynı oturumu iki kez eklemez.
Okunmadan geçilen (çok hızlı) oturumlar atlanır; --hizli-dahil bunları da ekler.
"""
import re
import sys
from pathlib import Path
import pandas as pd
from ozellikler import OZELLIKLER, SUTUNLAR

CSV = Path("data/oturumlar.csv")
EN_AZ_ORTALAMA_SN = 3  # src/uyum/kayit.ts ile aynı


def denetle(df: pd.DataFrame, ad: str, hizli_dahil: bool = False) -> pd.DataFrame:
    if list(df.columns) != SUTUNLAR:
        raise SystemExit(f"{ad}: sütunlar beklenenden farklı: {list(df.columns)}")
    if not (df.kaynak == "gercek").all():
        raise SystemExit(f"{ad}: kaynak sütunu 'gercek' olmalı")
    for sutun, desen in (("oturum_id", r"g-[0-9a-f]{12}"), ("katilimci_id", r"k-[0-9a-f]{6}")):
        kotu = [x for x in df[sutun].astype(str) if not re.fullmatch(desen, x)]
        if kotu:
            raise SystemExit(f"{ad}: {sutun} rastgele kimlik biçiminde değil: {kotu[0]}")
    df = df.assign(tekrar_no=pd.to_numeric(df.tekrar_no, errors="coerce").clip(upper=5))  # sözleşme: "5 ve üzeri"
    for sutun, alt, ust, _ in [*OZELLIKLER, ("riskli_secti", 0, 1, "")]:
        if not pd.to_numeric(df[sutun], errors="coerce").between(alt, ust).all():
            raise SystemExit(f"{ad}: {sutun} {alt}-{ust} aralığında olmalı")
    tam = df.groupby("oturum_id").sahne_no.apply(lambda s: sorted(s) == [1, 2, 3])
    if (~tam).any():
        print(f"{ad}: yarım kalan {int((~tam).sum())} oturum atlandı")
    df = df[df.oturum_id.map(tam)]
    ort = df[df.sahne_no > 1].groupby("oturum_id").onceki_sure_sn.mean()
    hizli = set(ort[ort < EN_AZ_ORTALAMA_SN].index)
    if hizli and hizli_dahil:
        print(f"{ad}: UYARI, {len(hizli)} oturum okunmadan geçilmiş (karar ortalaması {EN_AZ_ORTALAMA_SN} sn altında), yine de eklendi")
        return df
    if hizli:
        print(f"{ad}: okunmadan geçilen {len(hizli)} oturum atlandı (karar ortalaması {EN_AZ_ORTALAMA_SN} sn altında)")
    return df[~df.oturum_id.isin(hizli)]


if __name__ == "__main__":
    dosyalar = [x for x in sys.argv[1:] if x != "--hizli-dahil"]
    if not dosyalar:
        raise SystemExit(__doc__)
    ana = pd.read_csv(CSV)
    for yol in dosyalar:
        yeni = denetle(pd.read_csv(yol), yol, "--hizli-dahil" in sys.argv)
        yeni = yeni[~yeni.oturum_id.isin(ana.oturum_id)]
        ana = pd.concat([ana, yeni], ignore_index=True)
        print(f"{yol}: {yeni.oturum_id.nunique()} yeni oturum")
    ana.to_csv(CSV, index=False, lineterminator="\n")
    g = ana[ana.kaynak == "gercek"]
    print(f"Toplam gerçek: {g.oturum_id.nunique()} oturum, {g.katilimci_id.nunique()} katılımcı (hedef: en az 15 oturum, 3 kişi)")
