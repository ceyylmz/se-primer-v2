# Sürüm ve dağıtım

Uygulamanın hangi modeli kullandığı tek dosyada yazar: [`src/uyum/yayin.json`](src/uyum/yayin.json). Commit kimlikleri oradadır; bu belge onları tekrar etmez, çünkü iki yerde tutulan bilgi zamanla ayrışır.

## Sürümler

| Sürüm | Değişiklik |
|---|---|
| Uygulama v1 | Uyum sabit kuraldı: "Yeni başladım" diyen herkese aynı destek |
| Model v1.0 | İlk model. Yalnızca sentetik veri. Amacı hattı uçtan uca kurmak ve geri dönülecek bir sürüm bırakmak |
| Model v2.0 | Eğitim verisine gerçek oturumlar eklendi. Özellikler ve sözleşme aynı, bu yüzden iki sürüm birbirinin yerine geçebilir |

Metrikler ilgili sürümün model kartındadır (`model/README.md`; `train.py` yazar).

## Yayınlama

```bash
python train.py                                  # eşik altındaysa durur
python yayinla.py --repo KULLANICI/se-primer-uyum  # parite, yükleme, etiket, commit'e sabitleme
```

Uygulama modeli `https://huggingface.co/<repo>/resolve/<40 haneli commit>/model.onnx` adresinden indirir. `main` kabul edilmez (`src/uyum/surum.ts`). İndirilen dosyanın SHA-256 özeti `config.json` ile karşılaştırılır; tutmazsa model kullanılmaz.

## Geri alma

```bash
python yayinla.py --geri-al
git commit -am "Model geri alındı" && git push
```

Komut `aktif` ile `onceki` sürümü değiştirir; uygulama yeniden yayınlanınca eski commit'e döner. Hugging Face'te hiçbir şey silinmez.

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

v2.0'da gölge ve kanarya mekanizması kodda ve birim testlerinde hazırdır, gerçek trafikle henüz uygulanmamıştır.

## Mimari karar: model nerede çalışmalı?

| Soru | Tarayıcı (`onnxruntime-web`) **seçilen** | Mobil, gömülü (`onnxruntime-react-native`) | Kendi sunucumuz (FastAPI, Render) |
|---|---|---|---|
| Ağ ve gecikme | İlk açılışta çalışma zamanı (yaklaşık 13 MB, sıkıştırılmamış) ve model (yaklaşık 0,6 KB) iner. Sonra tahmin yereldir | İnternetsiz çalışır | Her tahminde ağ gidiş dönüşü; ücretsiz katmanda uyuyan sunucunun açılması da beklenir |
| Veri cihazdan çıkar mı? | **Hayır** | Hayır | Evet, davranış verisi her sahnede gönderilir |
| Model gizli kalır mı? | Hayır, dosya iner | Hayır, paketten çıkarılabilir | Dosya gizlidir; ama çok sayıda sorguyla davranışı kopyalanabilir |
| Güncelleme | Yeni commit'e sabitlemek yeterli | Mağaza veya OTA güncellemesi | Sunucuyu yeniden dağıtmak |

**Karar: tarayıcı.** Model yedi katsayı ve bir sabittir; gizlenecek bir değeri yoktur. Buna karşılık girdiler bir insanın ne kadar tereddüt ettiğini anlatır ve bunun cihazdan çıkmaması bizim için daha önemlidir.

**Vazgeçtiklerimiz:** 0,6 KB'lık bir model için yaklaşık 13 MB çalışma zamanı indiriliyor. Bu boyuttaki bir lojistik regresyon on satır JavaScript'le de hesaplanabilirdi. ONNX'i seçmemizin nedeni, model türü değiştiğinde uygulama kodunun değişmemesi ve Python ile birebir aynı dosyayı çalıştırabilmektir. İkinci bedel uzaktan izlemedir: kayma (drift) ancak yeni bir veri toplama turuyla görülür.

Tutora yazılan mesajlar bu kararın dışındadır; onlar v1'deki gibi sunucuya ve Gemini'ye gider.

`sunucu/app.py` aynı modelin üçüncü tüketicisidir ve paritesi `python tests/parite.py --sunucu ADRES` ile ölçülür.

## Yaşam döngüsü ve 3V

- **Velocity (hız):** Veri eklemek, eğitmek ve yayınlamak üç komuttur.
- **Validation (doğrulama):** Eğitimde eval kapısı, dışa aktarmada `1e-4` denetimi, yayında parite, uygulamada özet denetimi.
- **Versioning (sürümleme):** Model commit'e, kütüphaneler `requirements.txt`'e, eğitim verisi `config.json` içindeki `csv_sha256` değerine sabittir.

## Kaynaklar

Shankar vd. (2022), *Operationalizing Machine Learning* (3V); Amershi vd. (2019), *Software Engineering for Machine Learning*; Breck vd. (2017), *The ML Test Score*; Mitchell vd. (2019), *Model Cards for Model Reporting*. Bu çerçeveler ödev metni ve ders notları üzerinden kullanıldı.
