# SE Primer

SE Primer, yazılım mühendisliği öğrencilerine olay yönetimi, test disiplini ve kişisel veri güvenliğini karar tabanlı bir sağlık yazılımı senaryosu üzerinden öğreten mobil uyumlu bir web uygulamasıdır.

Oyuncu, laboratuvar sonuçlarının yanlış hastaya görünmesiyle başlayan kurgusal olayda üç karar verir. Uygulama her seçimden sonra ne olduğunu ve neden olduğunu açıklar; Sokratik tutor ise doğru cevabı doğrudan söylemeden oyuncunun gerekçesini düşünmesine yardım eder.

## Bağlantılar

- Çalışan uygulama: https://incident-control-sre-simulation-ops-center.ai.studio/
- AI Studio projesi: https://ai.studio/apps/6e5b63b6-1048-49d2-9754-53842d90d3e1
- Demo video: [docs/demo.mp4](docs/demo.mp4) (54 sn, Cypress kaydı, tutor yanıtı gerçek Gemini)

## Temel özellikler

- Seviye, rol ve hedefe göre kişiselleştirme
- Yeni başlayanlar için kavram açıklamaları ve süresiz karar modu
- Deneyimli kullanıcılar için 60 saniyelik geri sayım
- Üç ikili karar ve sekiz test edilebilir yol
- Her karar sonrasında “Ne oldu?” ve “Neden?” geri bildirimi
- Gemini ile çalışan, doğru cevabı söylemeyen Sokratik tutor
- Deterministik iyi ve riskli son hesaplaması
- Karar özeti ve teknik inceleme ekranı
- Tamamı kurgusal hasta ve olay verileri

## Senaryo

Bir hasta portalının laboratuvar sonuçları ekranı, önbellek anahtarındaki kullanıcı bağlamı hatası nedeniyle bazı kullanıcılara başka bir kurgusal hastanın sonuçlarını göstermektedir. Oyuncu şu kararları verir:

1. Olası veri gösterimini hemen sınırlandırmak
2. Düzeltmeyi iki sentetik hasta hesabıyla doğrulamak
3. Olay kanıtını maskeleyerek kısıtlı kanalda paylaşmak

İyi son yalnızca üç güvenli seçeneğin de seçilmesiyle oluşur. Diğer yedi yol riskli sona ulaşır. Güvenli seçenek her kararda aynı harf değildir ve seçenek metinleri hangisinin güvenli olduğunu söylemez.

## Tutor nasıl çalışır?

1. Oyuncunun mesajı `POST /api/tutor` ile sunucuya gider. API anahtarı tarayıcıya hiç ulaşmaz.
2. Sunucu, Gemini'ye yalnızca güncel kararı ve iki seçeneği verir. Hangisinin güvenli olduğunu söylemez.
3. Yanıt oyuncuya gösterilmeden kodla denetlenir (`server/tutor.ts`). Seçenek harfi, “yapmalısın” kalıbı veya doğru seçeneği adlandırma varsa reddedilir ve yeniden denenir.
4. Gemini'ye ulaşılamazsa o kararın hazır sorusu gösterilir ve ekranda bunun yapay zekâ yanıtı olmadığı yazar.

Oyunun sonucunu yapay zekâ belirlemez; sonuç sabit kurallarla hesaplanır.

## Kişiselleştirme

### Seviye

- **Yeni başladım:** Sayaç gösterilmez, kavram açıklamaları ve sade geri bildirim kullanılır.
- **Deneyimliyim:** 60 saniyelik sayaç ve daha teknik geri bildirim kullanılır. Süre dolduğunda cevaplanmamış kararlar riskli kabul edilir.

### Rol

- **Yazılım geliştirici:** Önbellek anahtarı ve kullanıcı bağlamı
- **QA mühendisi:** Sentetik hesaplar ve sonuç izolasyonu testi
- **SRE–DevOps:** Olayın etkisini sınırlandırma ve kontrollü yeniden açılış

### Hedef

- Krizi sınırlandırmak
- Güvenli yayın yapmak
- Veriyi korumak

## Teknoloji

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Express ve Gemini API (`@google/genai`)
- Cypress
- Lucide React

## Yerel çalıştırma

Gereksinim: Node.js 20 veya üzeri

```bash
npm install
npm run dev
```

Tutorun Gemini ile çalışması için `.env.example` dosyasını `.env.local` adıyla kopyalayıp `GEMINI_API_KEY` satırına anahtarınızı yazın. Anahtar yoksa uygulama hazır sorularla çalışır.

Uygulama varsayılan olarak `http://localhost:3000` adresinde açılır.

## Kontroller

Tür kontrolü:

```bash
npm run lint
```

Üretim derlemesi:

```bash
npm run build
```

Tutor denetimi testleri:

```bash
npm test
```

Cypress testleri (uygulamayı kendisi açar ve kapatır):

```bash
npm run test:e2e
```

Demo videosu (`cypress/videos/demo.cy.ts.mp4`):

```bash
npm run demo
```

Tutor eval koşusu (anahtar ister):

```bash
npm run eval:tutor
```

Etkileşimli Cypress arayüzü (önce `npm run dev`):

```bash
npm run test:e2e:open
```

## Test kapsamı

Cypress paketi aşağıdakileri doğrular:

- Başlangıçtaki üç zorunlu seçim
- `ABA` yolunun güvenli sona ulaşması
- Diğer yedi A/B yolunun riskli sona ulaşması
- Yeni başlayan modunda kavram açıklaması ve sayaç bulunmaması
- Deneyimli modunda 60 saniyelik sayaç
- Süre dolduğunda cevaplanmamış kararların riskli sayılması
- Tutora güncel kararın gönderilmesi, yanıtın gösterilmesi ve sonraki karara taşınmaması
- Gemini'ye ulaşılamadığında hazır sorunun ve uyarının gösterilmesi
- Yeniden başlatma davranışı

## Tutor değerlendirmesi

Aynı 20 öğrenci mesajı üç sürüme soruldu ve yanıtlar etiketlendi (örnek sayısı 20, sürüm başına tek koşu). v2 ve v3 etiketlerini yapay zekâ asistanı önerdi, öğrenci yanıtları okuyup onayladı:

| | v1: hazır cümleler | v2: ilk Gemini istemi | v3: yayındaki |
|---|--:|--:|--:|
| Cevabı ele veren | %0 | %10 | **%5** (1/20) |
| Tek seçeneğe iten | %0 | %35 | **%15** (3/20) |
| Yanlış bağlam veya yanıtsız soru | %35 | %0 | **%0** |

En sık hata olan tek taraflı soru, v3 isteminin hedefi oldu. Yanıtlar, etiketler ve sınırlar: [tutor-eval.md](tutor-eval.md).

## Bilerek yapılmayan özellikler

1. **Kullanıcı hesabı ve giriş:** Bir haftalık MVP kapsamında kişisel hesap yönetimi, temel öğrenme akışına katkı sağlamadığı için eklenmedi.
2. **İkinci senaryo:** Üç kararın geri bildirim ve test kalitesini korumak için kapsam tek laboratuvar olayıyla sınırlandırıldı.
3. **Gerçek hasta verisi veya hastane entegrasyonu:** Kişisel veri riski oluşturmamak ve simülasyonu güvenli tutmak için yalnızca kurgusal veriler kullanıldı.

## Proje dosyaları

```text
src/                  Uygulama kaynak kodu
server.ts, server/    Tutor sunucusu, istem ve sızıntı denetimi
tests/                Tutor denetimi testleri
eval/                 20 öğrenci mesajı ve ham eval yanıtları
cypress/e2e/          Uçtan uca testler
spec.md               Ürün spesifikasyonu ve kabul örnekleri
DESIGN.md             Tasarım sistemi ve Stitch üretim istemi
tutor-eval.md         20 mesajlık tutor değerlendirmesi
docs/stitch-screens.png  Stitch ekranlarının teslim görüntüsü
cypress.config.ts     Cypress yapılandırması
```

## Veri ve gizlilik

Uygulamadaki hasta adları, laboratuvar sonuçları, olay kimlikleri ve teknik kayıtlar tamamen kurgusaldır. Uygulama gerçek bir hastane sistemine bağlanmaz ve kullanıcı konuşmalarını kalıcı olarak saklamaz.
