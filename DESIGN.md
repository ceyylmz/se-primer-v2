# SE Primer — Tasarım Sistemi ve Mobil Ekranlar

## 1. Tasarım amacı

SE Primer, yazılım krizi yaşayan bir teknik ekip üyesinin karar verme hissini taşımalıdır. Arayüz ciddi ve güvenilir görünmeli, ancak eğitim uygulaması olduğu için kullanıcıyı korkutmamalıdır. Görsel yön, ödevdeki lacivert ve turuncu afişle uyumludur.

Tasarımın ana ilkeleri:

- Her ekranda tek bir ana görev bulunur.
- Kritik bilgi, karar seçeneklerinden önce gösterilir.
- Renk tek başına anlam taşımaz; durumlar simge ve metinle de açıklanır.
- Teknik dil kullanıcının seçtiği seviyeye göre sadeleşir.
- Mobil ekranda yatay kaydırma kullanılmaz.

## 2. Görsel yön — Gece Nöbeti

Karanlık lacivert zemin, olay müdahale odası hissi verir. Turuncu vurgu, karar ve zaman baskısını temsil eder. Açık krem metin uzun okumada beyaza göre daha yumuşak görünür.

### Renkler

| Kullanım | Renk | Değer |
|---|---|---|
| Ana arka plan | Gece laciverti | `#071A2E` |
| Yükseltilmiş yüzey | Derin mavi | `#0D2742` |
| İkincil yüzey | Koyu mavi | `#123454` |
| Ana metin | Sıcak beyaz | `#FFF7E8` |
| İkincil metin | Soluk mavi | `#A9C1D8` |
| Ana eylem | Turuncu | `#F59E42` |
| Bilgi | Açık mavi | `#54B3FF` |
| Güvenli durum | Yeşil | `#42D392` |
| Riskli durum | Mercan kırmızısı | `#FF6B6B` |
| Ayırıcı | Mavi-gri | `#284967` |

Kontrast hedefi normal metinlerde en az WCAG AA düzeyidir.

### Tipografi

- Yazı tipi: `Inter`, bulunamazsa sistem sans-serif
- Uygulama başlığı: 28 px, 700
- Ekran başlığı: 22 px, 700
- Bölüm başlığı: 17 px, 600
- Gövde metni: 15–16 px, 400
- Yardımcı metin: 13–14 px, 400
- Sayaç ve sayısal değerler: tabular numerals

### Ölçüler

- Hedef ekran: 360 × 800 px
- Yatay iç boşluk: 20 px
- Dikey bölüm aralığı: 24 px
- Bileşen iç boşluğu: 16 px
- Küçük aralık: 8 px
- Kart köşe yarıçapı: 16 px
- Düğme yüksekliği: en az 48 px
- Dokunma hedefi: en az 44 × 44 px

## 3. Ortak bileşenler

### Üst çubuk

- Sol tarafta küçük kitap simgesi ve `SE Primer` adı
- Sağ tarafta yalnızca sahne ekranında sayaç veya ilerleme
- 1 px alt ayırıcı

### İlerleme göstergesi

- `Karar 1 / 3` metni
- Üç parçalı yatay çizgi
- Tamamlanan parçalar turuncu, kalan parçalar mavi-gri
- Sadece renge bağlı kalmamak için sayısal metin bulunur

### Seçim kartı

- Başlık, bir cümle açıklama ve seçim harfi
- Tüm kart tıklanabilir
- Seçili durumda turuncu kenar ve onay simgesi
- Varsayılan durumda koyu mavi yüzey ve nötr kenar

### Geri bildirim alanı

- Seçimden sonra karar kartlarının altında açılır
- `Ne oldu?` ve `Neden?` başlıkları kullanılır
- Güvenli sonuçta yeşil, riskli sonuçta kırmızı durum simgesi bulunur
- Sonraki karar düğmesi geri bildirim okunduktan sonra etkinleşir

### Tutor alanı

- Varsayılan olarak kapalıdır
- `Bir ipucu iste` düğmesiyle açılır
- Tutor mesajı açık mavi vurgulu, koyu yüzeyli konuşma alanında gösterilir
- Tutor cevabı söylemez ve karar düğmelerinden birini işaretlemez

### Ana düğme

- Turuncu dolgu, lacivert metin
- Tam genişlik
- Fiil içeren kısa etiket: `Senaryoyu başlat`, `Sonraki karara geç`, `Yeniden oyna`

## 4. Ekran 1 — Giriş ve kişiselleştirme

### Amaç

Oyuncunun seviyesini, rolünü ve öğrenme hedefini tek ekranda almak.

### İçerik sırası

1. SE Primer logosu ve başlığı
2. `Bir yazılım krizinde nöbetçi sensin` açıklaması
3. Seviye seçimi
4. Rol seçimi
5. Hedef seçimi
6. `Senaryoyu başlat` düğmesi

### Metinler

- Başlık: `Laboratuvar sonuçları karıştı`
- Açıklama: `Üç karar ver. Her kararın teknik ve etik sonucunu gör.`
- Seviye: `Yeni başladım`, `Deneyimliyim`
- Rol: `Yazılım geliştirici`, `QA mühendisi`, `SRE–DevOps`
- Hedef: `Krizi sınırlandırmak`, `Güvenli yayın yapmak`, `Veriyi korumak`

### Davranış

- Her gruptan bir seçim yapılmadan ana düğme etkinleşmez.
- Seçimlerin varsayılan değeri yoktur.
- Deneyimli seviye seçildiğinde düğmenin üstünde `Senaryoda 60 saniyen olacak` açıklaması görünür.

## 5. Ekran 2 — Karar sahnesi

### Amaç

Kriz bilgisini, tek karar anını ve tutor desteğini dikkat dağıtmadan göstermek.

### İçerik sırası

1. Üst çubuk ve varsa 60 saniyelik sayaç
2. `Karar 1 / 3` ilerleme göstergesi
3. Saat ve olay etiketi: `09.10 · Veri güvenliği olayı`
4. Kısa olay anlatımı
5. Karar sorusu
6. A ve B seçim kartları
7. Tutor ipucu düğmesi
8. Seçimden sonra geri bildirim ve sonraki karar düğmesi

### Örnek karar metni

Başlık: `İlk müdahalen ne olacak?`

Olay: `Üç kullanıcı, kendilerine ait olmayan laboratuvar sonuçlarını gördüğünü bildirdi. Sorun yalnızca sonuç ekranında.`

- A: `Sonuç ekranını geçici olarak kapat`
- B: `Ekranı açık bırakıp önce hatayı araştır`

### Durumlar

- Karar verilmemiş
- A seçilmiş
- B seçilmiş
- Tutor ipucu açık
- Seçim sonrası güvenli geri bildirim
- Seçim sonrası riskli geri bildirim
- Deneyimli modda süre uyarısı: son 10 saniyede turuncudan kırmızıya geçer

## 6. Ekran 3 — Sonuç ve öğrenme özeti

### Amaç

Oyuncunun sonucunu, seçimlerini ve öğrenme noktalarını tek bakışta göstermek.

### İyi son

- Simge: kalkan içinde onay
- Başlık: `Sonuçlar yeniden güvende`
- Özet: `Erişimi durdurdun, iki sentetik hastayla izolasyonu doğruladın ve olay kanıtını güvenli paylaştın.`
- Durum etiketi: `Güvenli son`

### Kötü son

- Simge: uyarı üçgeni
- Başlık: `Olayın etkisi büyüdü`
- Özet, seçilen riskli kararlara göre oluşturulur.
- Durum etiketi: `Riskli son`

### Seçim özeti

Üç satır gösterilir:

1. İhlali sınırlandırma
2. Düzeltmeyi doğrulama
3. Olay kanıtını paylaşma

Her satırda oyuncunun seçimi, güvenli veya riskli durum simgesi ve tek cümlelik açıklama bulunur.

### Alt alan

- Seçilen hedefe göre bir öğrenme notu
- `Yeniden oyna` ana düğmesi
- `Kararları incele` ikincil düğmesi

## 7. Erişilebilirlik

- Bütün seçim kartları klavye ile seçilebilir olmalıdır.
- Seçim grupları anlamlı alan etiketlerine sahip olmalıdır.
- Sayaç her saniye ekran okuyucuya bildirilmez; yalnızca 30, 10 ve 5 saniye eşiklerinde duyurulur.
- Hata ve başarı yalnızca renkle anlatılmaz.
- Odak sırası görsel sırayla aynı olmalıdır.
- Hareket azaltma tercihi bulunan kullanıcılarda geçiş animasyonları kapatılmalıdır.

## 8. Stitch için ana üretim istemi

```text
Create three consistent mobile app screens for a Turkish educational product named "SE Primer". The product teaches software engineering through a branching incident scenario. Use a 360 x 800 mobile viewport.

Visual direction: dark navy incident-room atmosphere inspired by a software engineering book cover, with warm orange primary actions, cream text, muted blue secondary text, green safe states and coral-red risk states. Use Inter or a similar clean sans-serif. The interface must feel serious, calm and educational, not like a game dashboard. Avoid bottom navigation, account features, scoreboards, excessive badges and decorative charts.

Screen 1 — Onboarding:
Title: "Laboratuvar sonuçları karıştı"
Subtitle: "Üç karar ver. Her kararın teknik ve etik sonucunu gör."
Three required single-choice groups:
1. Seviye: Yeni başladım / Deneyimliyim
2. Rol: Yazılım geliştirici / QA mühendisi / SRE–DevOps
3. Hedef: Krizi sınırlandırmak / Güvenli yayın yapmak / Veriyi korumak
Primary full-width button: "Senaryoyu başlat"

Screen 2 — Decision scene:
Top bar with SE Primer, progress "Karar 1 / 3", and a 60-second timer state.
Incident label: "09.10 · Veri güvenliği olayı"
Scenario: "Üç kullanıcı, kendilerine ait olmayan laboratuvar sonuçlarını gördüğünü bildirdi. Sorun yalnızca sonuç ekranında."
Question: "İlk müdahalen ne olacak?"
Choice A: "Sonuç ekranını geçici olarak kapat"
Choice B: "Ekranı açık bırakıp önce hatayı araştır"
Secondary action: "Bir ipucu iste"
Show a compact tutor hint area without revealing the correct option.

Screen 3 — Successful result:
Shield-check icon and status "Güvenli son"
Title: "Sonuçlar yeniden güvende"
Summary: "Erişimi durdurdun, iki sentetik hastayla izolasyonu doğruladın ve olay kanıtını güvenli paylaştın."
Show three decision summary rows: İhlali sınırlandırma, Düzeltmeyi doğrulama, Olay kanıtını paylaşma.
Primary button: "Yeniden oyna"
Secondary button: "Kararları incele"

Use large touch targets, clear focus states, WCAG AA contrast and no horizontal scrolling. Keep components and spacing consistent across all screens.
```

## 9. Stitch çıktısı kontrol listesi

- Üç ekran aynı renkleri, tipografiyi ve bileşenleri kullanıyor.
- Giriş ekranında üç zorunlu soru bulunuyor.
- Sahne ekranında yalnızca tek karar gösteriliyor.
- Sonuç ekranında üç kararın özeti bulunuyor.
- Tutor doğru seçeneği görsel olarak işaretlemiyor.
- Hesap, giriş, profil veya alt navigasyon eklenmemiş.
- Bütün metinler Türkçe ve okunaklı.
- Ekranlar 360 px genişlikte yatay kaydırma oluşturmuyor.

