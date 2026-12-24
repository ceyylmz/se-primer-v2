# Sürüm ve dağıtım

Uygulamanın hangi modeli kullandığı tek dosyada yazar: [`src/uyum/yayin.json`](src/uyum/yayin.json). Commit kimlikleri oradadır; bu belge onları tekrar etmez, çünkü iki yerde tutulan bilgi zamanla ayrışır.

## Sürümler

| Sürüm | Değişiklik |
|---|---|
| Uygulama v1 | Uyum sabit kuraldı: "Yeni başladım" diyen herkese aynı destek |
| Uygulama v2.0 | Uyum kararını model veriyor. Yayındaki model: **v1.0** |
| Model v1.0 (**yayında**) | İlk model. Yalnızca sentetik veriyle eğitildi ve kabul eşiklerini geçti |
| Model v2.0 (**yayınlanmadı**) | Eğitime 15 gerçek oturum eklendi, eval kapısı durdurdu |

Metrikler model kartındadır (`model/README.md`; `train.py` yazar).

### Model v2.0 neden yayınlanmadı?

`python train.py` komutunu çalıştırdığınızda aynı sonucu görürsünüz:

| Ölçüm | v2.0 adayı | Eşik (eğitimden önce, spec bölüm 17–20) |
|---|---|---|
| ROC AUC (test) | 0,708 | en az 0,70 |
| Duyarlılık (test) | **0,627** | en az **0,65** |
| Kesinlik (test) | 0,504 | v1 kuralından (0,385) yüksek |

Toplanan 15 oturumda kararların çoğu 1 saniyeden kısa sürede, metin okunmadan verildi ([veri sözlüğü](data/SOZLUK.md)). Eşiği düşürmek yerine v1.0'da kaldık.

Yayındaki v1.0 da bu 45 gerçek kararda denendi: ROC AUC **0,46**, yani rastgele tahminden iyi değil. **Modelin gerçek oyuncularda işe yaradığına dair kanıtımız yok.** Sentetik testteki 0,78 yalnızca kendi varsaydığımız kuralı geri bulduğunu gösterir. Sıradaki iş, metni okuyan oyunculardan yeni veri toplamaktır.

## Yayınlama

```bash
python train.py --surum 1.0 --yalniz-sentetik    # yayındaki model; eşik altındaysa durur
python yayinla.py --repo KULLANICI/se-primer-uyum  # parite, yükleme, etiket, commit'e sabitleme
```

Uygulama modeli `https://huggingface.co/<repo>/resolve/<40 haneli commit>/model.onnx` adresinden indirir. `main` kabul edilmez (`src/uyum/surum.ts`). İndirilen dosyanın SHA-256 özeti `config.json` ile karşılaştırılır; tutmazsa model kullanılmaz.

## Geri alma

```bash
python yayinla.py --geri-al
git commit -am "Model geri alındı" && git push
```

Komut `aktif` ile `onceki` sürümü değiştirir; uygulama yeniden yayınlanınca eski commit'e döner. Hugging Face'te hiçbir şey silinmez. Şu an yayında tek model sürümü olduğu için dönülecek bir model yoktur; komut ikinci sürüm yayınlandığında çalışır. O zamana kadar geri dönüş, uygulamayı önceki git commit'inden yeniden yayınlamaktır.

**Ne zaman geri alınır?** Parite testi kırılırsa, konsolda "Uyum modeli kullanılamadı" uyarısı görülürse ya da destek açılma oranı model kartındaki değerden 20 puandan fazla saparsa. Model hiç yüklenemezse geri almayı beklemeye gerek yoktur: oyun desteksiz sürer.

## Yeni sürümü güvenle devreye alma

`yayin.json` içinde `aday`, `mod` ve `kanarya_yuzde` alanları vardır. Bir oturum her zaman aynı gruba düşer (oturum kimliğinin özeti).

| Aşama | Ayar | Oyuncu ne görür? | Geçiş koşulu |
|---|---|---|---|
| 1. Gölge (shadow) | `"mod": "golge"` | Yalnızca aktif sürümü. Aday sessizce çalışır, iki karar tarayıcıda yan yana saklanır | En az 30 kararda hata yok; iki sürüm kararların en az %80'inde aynı |
| 2. Kanarya (canary) | `"mod": "kanarya"`, `5` | Oturumların %5'i adayı | Yükleme hatası yok |
| 3. Aşamalı geçiş | `25` → `50` → `100` | Giderek artan oran | Her adımda destek oranı beklenen aralıkta |
| 4. Tam | `aday` → `aktif`, `mod: "tam"` | Herkes yeni sürümü | |

**Bu ölçekte dürüst değerlendirme:** Bizim birkaç on oyuncumuz var. %5'lik kanarya birkaç oturum eder ve istatistiksel bir şey söylemez; yalnızca "çöküyor mu?" sorusunu yanıtlar. Bu yüzden bizim için asıl güvenlik aşaması gölge dağıtımdır: aday her oturumda çalışır ama kimseyi etkilemez. Gölge kayıtları oyuncunun cihazında kaldığı için uzaktan izleme yapılamaz; bu, veriyi cihazdan çıkarmama kararının bedelidir.

Gölge ve kanarya mekanizması kodda ve birim testlerinde hazırdır; ikinci bir model sürümü yayınlanmadığı için gerçek trafikle henüz uygulanmamıştır.

## Mimari karar: model nerede çalışmalı?

| Soru | Tarayıcı (`onnxruntime-web`) **seçilen** | Mobil, gömülü (`onnxruntime-react-native`) | Kendi sunucumuz (FastAPI, Render) |
|---|---|---|---|
| Ağ ve gecikme | İlk açılışta çalışma zamanı (yaklaşık 15 MB, sıkıştırılmamış) ve model (yaklaşık 0,6 KB) iner. Sonra tahmin yereldir | İnternetsiz çalışır | Her tahminde ağ gidiş dönüşü; ücretsiz katmanda uyuyan sunucunun açılması da beklenir |
| Veri cihazdan çıkar mı? | **Hayır** | Hayır | Evet, davranış verisi her sahnede gönderilir |
| Model gizli kalır mı? | Hayır, dosya iner | Hayır, paketten çıkarılabilir | Dosya gizlidir; ama çok sayıda sorguyla davranışı kopyalanabilir |
| Güncelleme | Yeni commit'e sabitlemek yeterli | Mağaza veya OTA güncellemesi | Sunucuyu yeniden dağıtmak |

**Karar: tarayıcı.** Model yedi katsayı ve bir sabittir; gizlenecek bir değeri yoktur. Buna karşılık girdiler bir insanın ne kadar tereddüt ettiğini anlatır ve bunun cihazdan çıkmaması bizim için daha önemlidir.

**Vazgeçtiklerimiz:** 0,6 KB'lık bir model için yaklaşık 15 MB çalışma zamanı indiriliyor. Bu boyuttaki bir lojistik regresyon on satır JavaScript'le de hesaplanabilirdi. ONNX'i seçmemizin nedeni, model türü değiştiğinde uygulama kodunun değişmemesi ve Python ile birebir aynı dosyayı çalıştırabilmektir. İkinci bedel uzaktan izlemedir: kayma (drift) ancak yeni bir veri toplama turuyla görülür.

Tutora yazılan mesajlar bu kararın dışındadır; onlar v1'deki gibi sunucuya ve Gemini'ye gider.

`sunucu/app.py` aynı modelin üçüncü tüketicisidir ve paritesi `python tests/parite.py --sunucu ADRES` ile ölçülür.

## Yaşam döngüsü ve 3V

- **Velocity (hız):** Veri eklemek, eğitmek ve yayınlamak üç komuttur.
- **Validation (doğrulama):** Eğitimde eval kapısı, dışa aktarmada `1e-4` denetimi, yayında parite, uygulamada özet denetimi.
- **Versioning (sürümleme):** Model commit'e, kütüphaneler `requirements.txt`'e, eğitim verisi `config.json` içindeki `csv_sha256` değerine sabittir.

## Kaynaklar

Shankar vd. (2022), *Operationalizing Machine Learning* (3V); Amershi vd. (2019), *Software Engineering for Machine Learning*; Breck vd. (2017), *The ML Test Score*; Mitchell vd. (2019), *Model Cards for Model Reporting*. Bu çerçeveler ödev metni ve ders notları üzerinden kullanıldı.
