# SE Primer v2

Yazılım mühendisliği öğrencilerine olay yönetimi, test disiplini ve veri güvenliğini üç kararlı bir hikâyeyle öğreten web oyunu. v2'de oyun, oyuncunun **davranışından öğrenen küçük bir modelle** uyum sağlar.

## Model neye karar veriyor?

*"Bu oyuncu, birazdan göreceği kararda riskli seçeneği seçmeye ne kadar yakın?"*

Model bunu sahne açılırken, oyuncunun o ana kadarki davranışından tahmin eder: ne kadar düşündü, seçenekler arasında kaç kez gidip geldi, kaçıncı kez oynuyor, daha önce riskli seçti mi, tutora yazdı mı. Olasılık eşiği geçerse o sahnede bir soru kartı açılır, süreli oyuncuya 20 saniye eklenir ve anlatım sadeleşir. Destek doğru cevabı söylemez; oyunun sonucunu model belirlemez.

Başlangıç reposundaki örnek "ipucuna ihtiyacı var mı?" diye soruyordu ve bunun için birinin ihtiyacı elle etiketlemesi gerekirdi. Riskli seçimi ise oyunun kendisi gözlemler, etiket ölçülmüş bir sonuçtur.

## Bağlantılar

- Çalışan uygulama: **EKLENECEK**
- Hugging Face modeli (commit'li): **EKLENECEK**
- Demo video: **EKLENECEK**
- v1: https://github.com/ceyylmz/se-primer

## Kurulum

```bash
npm ci
pip install -r requirements.txt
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
| `python train.py` | Eğitir, ölçer, eşiği geçerse paketler |
| `python tests/parite.py` | Python referansı. `--yayin`: Hugging Face'teki sürüm, `--sunucu ADRES`: bonus sunucu |
| `python yayinla.py --repo K/R` | Yükler ve uygulamayı commit'e sabitler |
| `npm test` | Sözleşme, sürüm seçimi, tereddüt sayacı ve tutor birim testleri |
| `npm run test:e2e` | Parite, uyum ve v1 regresyon testleri (Cypress) |
| `npm run demo` | Demo videosu |

## Sentetik verinin kuralı

Her sentetik oyuncunun gizli bir "yatkınlık" değeri vardır. Yatkın oyuncu daha hızlı karar verir, daha çok gidip gelir ve daha çok riskli seçim yapar; tekrar oynamak ve tutora yazmak riski azaltır. Bu **bizim varsayımımızdır**, ölçülmüş bir gerçek değildir. Bu yüzden sentetik test metriği "model kuralımızı ne kadar geri buldu?" sorusunu yanıtlar. Gerçek oturumların metrikleri [model kartında](model/README.md) ayrıca verilir.

## Testler

- **Diferansiyel:** `tests/parite.json` içindeki 5 girdinin olasılığını Python hesaplar; oyunun çıkarım kodu aynı girdileri `/?parite=1` sayfasında çalıştırır. Fark `1e-4`'ten küçük olmalıdır.
- **Regresyon:** v1'in Cypress dosyası (`se-primer.cy.ts`) hiç değiştirilmeden v2'de de çalışır.
- **Uyum:** Aynı sahnede iki oyuncuya iki farklı karar; bozuk modelle oyunun sürmesi.

## Belgeler

[spec.md](spec.md) (v2: bölüm 17–20) · [data/SOZLUK.md](data/SOZLUK.md) · [model/README.md](model/README.md) · [RELEASE.md](RELEASE.md) · [SINAV_TASARIMI.md](SINAV_TASARIMI.md) · [tutor-eval.md](tutor-eval.md) (v1)

## Yapay zekâ kullanımı

- **Claude:** model hedefi önerisi, spec v2, eğitim ve yayın betikleri, uygulama kodu, testler, belgeler ve sınav taslağı.
- **Gemini:** oyundaki tutorun yanıtları; Google AI Studio uygulamanın barındırılması.
- **Öğrenci:** gerçek oturumların toplanması, eğitimin ve testlerin çalıştırılması, yayın.
- **Elle düzeltilenler:** *(teslimden önce öğrenci dolduracak)*
