# SE Primer v2

Yazılım mühendisliği öğrencilerine olay yönetimi, test disiplini ve veri güvenliğini üç kararlı bir hikâyeyle öğreten web oyunu. v2'de oyun, oyuncunun **davranışından öğrenen küçük bir modelle** uyum sağlar.

## Model neye karar veriyor?

*"Bu oyuncu, birazdan göreceği kararda riskli seçeneği seçmeye ne kadar yakın?"*

Model bunu sahne açılırken, oyuncunun o ana kadarki davranışından tahmin eder: ne kadar düşündü, seçenekler arasında kaç kez gidip geldi, kaçıncı kez oynuyor, daha önce riskli seçti mi, tutora yazdı mı. Olasılık eşiği geçerse o sahnede bir soru kartı açılır, süreli oyuncuya 20 saniye eklenir ve anlatım sadeleşir. Destek doğru cevabı söylemez; oyunun sonucunu model belirlemez.

Başlangıç reposundaki örnek "ipucuna ihtiyacı var mı?" diye soruyordu ve bunun için birinin ihtiyacı elle etiketlemesi gerekirdi. Riskli seçimi ise oyunun kendisi gözlemler, etiket ölçülmüş bir sonuçtur.

## Durum

- Yayındaki model **v1.0**: yalnızca sentetik veriyle eğitildi, kabul eşiklerini geçti.
- 15 gerçek oturum toplandı, ama kararlar okunmadan verildiği için veri kalitesi düşük. Bu veriyle eğitilen **v2.0 eşiği geçemedi ve yayınlanmadı**.
- Bu yüzden modelin gerçek oyuncularda başarılı olduğu gösterilmiş değildir. Ayrıntı: [RELEASE.md](RELEASE.md).

## Bağlantılar

- Çalışan uygulama: https://se-primer-v2-1.ai.studio
- Hugging Face modeli (commit'li): https://huggingface.co/ceyylmz/se-primer-uyum/tree/5d1382234e2bda864c9d9a0a9521088e0b705592
- Demo video (63 sn): https://github.com/ceyylmz/se-primer-v2/blob/main/docs/demo-v2.mp4
- v1: https://github.com/ceyylmz/se-primer

## Kurulum

```bash
npm ci
python -m pip install -r requirements.txt
npm run dev
```

Uygulama `http://localhost:3000` adresinde açılır. Node.js 22+ ve Python 3.12+ gerekir. Tutorun Gemini ile çalışması için `.env.example` dosyasını `.env.local` olarak kopyalayıp anahtarınızı yazın; model için anahtar gerekmez.

## Akış

```mermaid
flowchart LR
  O["Oyun /?veri=1<br/>onaylı, destek kapalı"] -->|CSV| D[(data/oturumlar.csv)]
  S["sentetik.py<br/>tohum 42"] --> D
  D --> T["train.py<br/>eval kapısı"]
  T -->|eşik altı| X((durur))
  T --> M["model/<br/>model.onnx + config.json + kart"]
  M --> P{"parite<br/>1e-4"}
  P --> H["Hugging Face<br/>commit"]
  H -->|resolve/commit| W["Tarayıcı<br/>onnxruntime-web"]
  M --> Y["Python kahin"]
  M --> F["FastAPI (bonus)"]
```

| Komut | Ne yapar? |
|---|---|
| `python sentetik.py` | Sentetik oturumları yeniden üretir (400 oturum, tohum 42) |
| `python veri_ekle.py dosya.csv` | Gerçek oturumları denetleyip ekler |
| `python train.py --surum 1.0 --yalniz-sentetik` | Yayındaki modeli yeniden üretir |
| `python train.py` | Gerçek veriyle v2.0'ı dener; şu anki veriyle eşikte **durur** |
| `python tests/parite.py` | Python referansı. `--yayin`: Hugging Face'teki sürüm, `--sunucu ADRES`: bonus sunucu |
| `python yayinla.py --repo K/R` | Yükler ve uygulamayı commit'e sabitler |
| `npm test` | Sözleşme, sürüm seçimi, tereddüt sayacı ve tutor birim testleri |
| `npm run test:e2e` | Parite, uyum ve v1 regresyon testleri (Cypress) |
| `npm run demo` | Demo videosu |

## Sentetik verinin kuralı

Her sentetik oyuncunun gizli bir "yatkınlık" değeri vardır. Yatkın oyuncu daha hızlı karar verir, daha çok gidip gelir ve daha çok riskli seçim yapar; tekrar oynamak ve tutora yazmak riski azaltır. Bu **bizim varsayımımızdır**, ölçülmüş bir gerçek değildir. Bu yüzden sentetik test metriği "model kuralımızı ne kadar geri buldu?" sorusunu yanıtlar. Gerçek oturumlardaki sonuç [RELEASE.md](RELEASE.md) içindedir.

## Testler

- **Diferansiyel:** `tests/parite.json` içindeki 5 girdinin olasılığını Python hesaplar; oyunun çıkarım kodu aynı girdileri `/?parite=1` sayfasında çalıştırır. Fark `1e-4`'ten küçük olmalıdır.
- **Regresyon:** v1'in Cypress dosyası (`se-primer.cy.ts`) hiç değiştirilmeden v2'de de çalışır.
- **Uyum:** Aynı sahnede iki oyuncuya iki farklı karar; bozuk modelle oyunun sürmesi.

Son çalıştırma (24 Aralık 2026, Windows): Cypress **21/21** (16 v1 regresyon, 1 parite, 4 uyum), birim testleri 14/14, Python paritesi 5/5.

## Belgeler

[spec.md](spec.md) (v2: bölüm 17–20) · [data/SOZLUK.md](data/SOZLUK.md) · [model/README.md](model/README.md) · [RELEASE.md](RELEASE.md) · [SINAV_TASARIMI.md](SINAV_TASARIMI.md) · [tutor-eval.md](tutor-eval.md) (v1)

## Yapay zekâ kullanımı

- **Claude:** model hedefi önerisi, spec v2, eğitim ve yayın betikleri, uygulama kodu, testler, belgeler ve sınav taslağı.
- **Gemini:** oyundaki tutorun yanıtları; Google AI Studio uygulamanın barındırılması.
- **Öğrenci:** gerçek oturumların toplanması, modelin Hugging Face'te yayınlanması, Cypress testlerinin ve demonun çalıştırılması.
- **Öğrencinin düzelttirdikleri:** Kod elle değiştirilmedi. Veri dosyasındaki 3 kimliğin aslında 5 kişiye ait olduğunu öğrenci bildirdi, veri sözlüğü buna göre düzeltildi. Sınav sorusunu öğrenci çözdü; anlaşılmayan 6. soru yeniden yazıldı ve öğrencinin değişen kararı metne eklendi.

## Kaynaklar

Yaşam döngüsü, 3V ve mimari tartışması [RELEASE.md](RELEASE.md) içindedir.

- Sommerville, *Software Engineering* (10. baskı): Bl. 8 (doğrulama ve geçerleme, regresyon), 17 (dağıtık sistemler), 18 (servisler), 25 (konfigürasyon yönetimi)
- Amershi vd. (2019), *Software Engineering for Machine Learning: A Case Study*
- Shankar vd. (2022), *Operationalizing Machine Learning: An Interview Study*
- Mitchell vd. (2019), *Model Cards for Model Reporting*
- Breck vd. (2017), *The ML Test Score*
- Stanford HAI (2025), *AI Index Report*; Gartner (2025), göreve özel küçük modeller öngörüsü (ödev metninden aktarıldı)
- Belgeler: [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/), [sklearn-onnx](https://onnx.ai/sklearn-onnx/), [Hugging Face Hub](https://huggingface.co/docs/hub), [Cypress](https://docs.cypress.io)
