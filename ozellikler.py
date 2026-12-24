"""Eğitim, dışa aktarma ve testlerin ortak sözleşmesi. Sıra değişirse model yanlış girdi alır."""
OZELLIKLER = [
    # ad, alt sınır, üst sınır, açıklama
    ("seviye", 0, 1, "0: yeni başladım, 1: deneyimliyim"),
    ("sahne_no", 1, 3, "Tahmin yapılan karar"),
    ("tekrar_no", 0, 5, "Senaryoyu daha önce kaç kez bitirdi"),
    ("onceki_sure_sn", 0, 120, "Bir önceki adımda geçen süre (saniye)"),
    ("gidip_gelme", 0, 10, "Bir önceki adımda seçenekler arasında gidip gelme"),
    ("onceki_riskli_sayisi", 0, 2, "Bu oyunda şimdiye kadarki riskli karar"),
    ("ipucu_sayisi", 0, 5, "Tutora şimdiye kadar yazılan mesaj"),
]
ADLAR = [o[0] for o in OZELLIKLER]
SUTUNLAR = ["oturum_id", "katilimci_id", *ADLAR, "riskli_secti", "kaynak"]
