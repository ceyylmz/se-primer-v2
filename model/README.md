---
language: tr
library_name: onnx
pipeline_tag: tabular-classification
tags: [onnx, sklearn, logistic-regression, education]
---

# SE Primer uyum modeli v1.0

## Amaç

SE Primer adlı eğitim oyununda, oyuncunun **birazdan göreceği kararda riskli seçeneği seçme olasılığını** tahmin eder. Olasılık 0,36 veya üstüyse oyun o sahnede destek açar: bir soru kartı, süreli oyuncuya 20 saniye ve sade anlatım.

Tür: standartlaştırma + lojistik regresyon (scikit-learn), ONNX'e aktarıldı. Dosyalar: `model.onnx`, `config.json` (sözleşme).

## Girdiler

| Özellik (bu sırayla) | Aralık | Anlamı |
|---|---|---|
| `seviye` | 0–1 | 0: yeni başladım, 1: deneyimliyim |
| `sahne_no` | 1–3 | Tahmin yapılan karar |
| `tekrar_no` | 0–5 | Senaryoyu daha önce kaç kez bitirdi |
| `onceki_sure_sn` | 0–120 | Bir önceki adımda geçen süre (saniye) |
| `gidip_gelme` | 0–10 | Bir önceki adımda seçenekler arasında gidip gelme |
| `onceki_riskli_sayisi` | 0–2 | Bu oyunda şimdiye kadarki riskli karar |
| `ipucu_sayisi` | 0–5 | Tutora şimdiye kadar yazılan mesaj |

Değerler modele verilmeden önce aralığa kırpılır. Çıktı `probabilities`, ikinci sütun riskli olasılığıdır.

## Veri

400 sentetik ve 0 gerçek oturum; her oturum 3 karardır. Sentetik veri, tohumu 42 olan `sentetik.py` ile üretildi ve kuralı bizim varsayımımızdır. Kişisel veri yoktur.

## Metrikler

| | Karar sayısı | ROC AUC | Duyarlılık | Kesinlik | v1 kuralının kesinliği | Destek açılma oranı |
|---|--:|--:|--:|--:|--:|--:|
| Test bölümü | 300 | 0,78 | 0,79 | 0,53 | 0,41 | 0,51 |

Kabul eşiği eğitimden önce yazıldı: ROC AUC en az 0,70, duyarlılık en az 0,65, kesinlik v1 kuralından yüksek.

**Bu sürümde gerçek kullanıcı verisi yoktur.** Metrikler, modelin bizim yazdığımız sentetik kuralı ne kadar geri bulduğunu gösterir; gerçek oyuncularda başarısını göstermez.

## Sınırlar

- Test bölümünün çoğu sentetiktir. Yüksek bir değer, gerçek oyuncuları iyi tahmin ettiği anlamına gelmez.
- Desteklerin yaklaşık 47/100'ü, güvenli seçecek oyuncuya açılır. Destek zararsız olduğu için kaçırmak yerine fazla açmak tercih edildi.
- `gidip_gelme` fare ve klavyede ölçülür; dokunmatik ekranda çoğunlukla 0'dır. Telefondaki oyuncunun tereddüdü eksik görülür.
- Tek senaryo ve üç kararla eğitildi; başka senaryoya taşınamaz.

## Kullanılmaması gereken durumlar

- Öğrenciye not vermek, onu sıralamak veya işe alım
- Bir kişinin bilgisi, dikkati ya da kişiliği hakkında sonuç çıkarmak
- Gerçek olay yönetimi veya sağlıkla ilgili kararlar
