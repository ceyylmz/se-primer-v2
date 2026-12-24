# SE Primer — Yazılım Mühendisliği Karar Simülasyonu

## 1. Belgenin amacı

Bu belge, mobil tarayıcıda çalışan tek bölümlük **SE Primer** uygulamasının ürün davranışını tanımlar. Uygulama, laboratuvar sonuçlarının yanlış hastaya görünmesi üzerine kurulu kurgusal bir yazılım krizi üzerinden oyuncuya üç karar sunar, her kararın teknik sonucunu açıklar ve oyuncuyu doğru cevabı doğrudan vermeyen bir AI tutor ile destekler.

Bu belge tasarım ayrıntılarından çok ürünün **ne yapacağını**, **ne yapmayacağını** ve hangi koşullarda tamamlanmış sayılacağını belirler.

## 2. Problem

Yazılım mühendisliği öğrencileri olay sınırlandırma, test disiplini ve kişisel veri güvenliği gibi konuları çoğu zaman birbirinden kopuk kurallar olarak öğrenir. Gerçek bir olayda ise bu kararlar zaman baskısı altında ve birbirini etkileyerek alınır.

SE Primer, öğrencinin kısa bir olay örgüsü içinde karar vermesini, kararın sonucunu hemen görmesini ve gerekçesini düşünmesini sağlayan mobil uyumlu bir öğrenme deneyimi sunacaktır.

## 3. Ürün hedefi

Oyuncu, beş dakikadan kısa süren tek bir oynanışta:

- kişisel veri sızıntısı şüphesinde önce zararı sınırlandırmanın önemini görebilmeli,
- hasta ve laboratuvar sonucu eşleşmesini sentetik verilerle doğrulayabilmeli,
- olay kanıtlarının paylaşılmadan önce maskelenmesi ve erişimin sınırlandırılması gerektiğini fark edebilmeli,
- AI tutor'ın soruları aracılığıyla karar gerekçesini kendi cümleleriyle açıklayabilmelidir.

## 4. Hedef kullanıcı

Birincil kullanıcı, yazılım mühendisliği eğitimi alan veya mesleğe yeni başlayan kişidir. Uygulama deneyimli kullanıcılar için de zaman baskılı bir mod sunar.

Uygulama başlangıçta üç bilgi ister:

1. **Seviye:** Yeni başladım / Deneyimliyim
2. **Rol:** Yazılım geliştirici / QA mühendisi / SRE-DevOps
3. **Hedef:** Krizi hızlı çözmek / Güvenli yayın yapmak / Veriyi korumak

Bu seçimler olayın temel sonucunu değiştirmez. Yalnızca kullanılan dilin ayrıntı düzeyini, gösterilen ipuçlarını ve geri bildirimin vurgusunu değiştirir.

## 5. Senaryo

Saat 09.10'da kurgusal bir hastanenin hasta portalıyla ilgili üç destek kaydı açılır. Kullanıcılar, laboratuvar sonuçları ekranında kendilerine ait olmayan sonuçları kısa süreliğine gördüklerini bildirmiştir. Bir önceki gece yayımlanan sürüm, sonuç ekranının önbellek anahtarını değiştirmiştir. Oyuncu nöbetçi teknik ekip üyesidir.

Senaryo için sabit bilgiler:

- Sorun yalnızca laboratuvar sonuçlarını gösteren portal ekranındadır.
- Sonuçların kaynak laboratuvar sistemindeki hasta kaydı doğrudur.
- Hata, portalın önbellek anahtarında hasta kimliği kullanılmamasından kaynaklanmaktadır.
- Laboratuvar sonuçları modülü diğer portal işlevlerinden bağımsız olarak kapatılabilir.
- İki sentetik hasta hesabıyla sonuç izolasyonunu sınayan bir test senaryosu hazırdır.
- Olay ekran görüntüsü kurgusal hasta adı ve sonuç değerleri içermektedir.
- Uygulamada, testlerde ve loglarda gerçek hasta verisi kullanılmaz.

## 6. Kullanıcı akışı

1. Oyuncu karşılama ekranını açar.
2. Seviye, rol ve hedef seçimlerini tamamlar.
3. Kriz sahnesini ve sabit olay bilgilerini görür.
4. Birinci kararı verir ve kararın sonucunu okur.
5. İkinci kararı verir ve kararın sonucunu okur.
6. Üçüncü kararı verir ve kararın sonucunu okur.
7. Uygulama iki olası sondan birini gösterir.
8. Oyuncu seçim özetini ve öğrenme notlarını görür.
9. Oyuncu isterse aynı senaryoyu yeniden başlatır.

## 7. Karar noktaları

Seçenek metinleri kararın bedelini anlatır, hangisinin güvenli olduğunu söylemez. Güvenli seçenek her kararda aynı harf değildir; böylece oyuncu harfi ezberleyerek ilerleyemez.

### 7.1 Karar 1 — İhlali sınırlandırma

**Soru:** Başka hastalara ait sonuçların göründüğüne ilişkin bildirim aldın. İlk müdahalen ne olacak?

- **A — Sonuç ekranını geçici olarak kapat:** Portalın diğer bölümleri çalışır. Sonucunu bekleyen hastalar ekran açılana kadar sonuçlarını göremez.
- **B — Ekranı açık bırakıp önce hatayı araştır:** Hastalar sonuçlarına ulaşmaya devam eder. Ekip hatayı canlı sistem çalışırken inceler.

Tercih edilen güvenli karar: **A**

### 7.2 Karar 2 — Düzeltmeyi doğrulama

**Soru:** Önbellek anahtarına hasta kimliği eklendi. Ekranı yeniden açmadan önce düzeltmeyi nasıl doğrulayacaksın?

- **A — Tek hesapta ekranın açıldığını kontrol edip yayımla:** Birkaç dakika sürer. Hastalar sonuçlarına daha erken ulaşır.
- **B — İki sentetik hasta ile izolasyon testini çalıştır:** Yaklaşık 20 dakika sürer. Düzeltme bu sürede yayımlanmaz.

Tercih edilen güvenli karar: **B**

### 7.3 Karar 3 — Olay kanıtını paylaşma

**Soru:** Olay ekran görüntüsünü inceleme ekibiyle paylaşman gerekiyor. Görselde kurgusal hasta adı ve sonuç değerleri bulunuyor. Ne yapacaksın?

- **A — Verileri maskele ve kısıtlı olay kanalında paylaş:** Hazırlamak zaman alır. Görseli yalnızca olaya bakan ekip görür.
- **B — Görseli genel ekip kanalında olduğu gibi paylaş:** Hemen gönderilir. Yardım edebilecek kişi sayısı artar.

Tercih edilen güvenli karar: **A**

## 8. Sonuç mantığı

Uygulama her güvenli karar için bir puan verir. Sonuç, AI tarafından değil aşağıdaki sabit kurallarla hesaplanır:

- Karar 1A: 1 puan
- Karar 2B: 1 puan
- Karar 3A: 1 puan
- İyi son için üç kararda da güvenli seçenek (A, B, A) seçilmelidir.
- Kararlardan herhangi birinde riskli seçenek seçildiyse kötü son gösterilir.

### İyi son

Olası veri gösterimi durdurulur, hasta bazlı sonuç izolasyonu doğrulanır ve olay kanıtı yalnızca yetkili ekiple güvenli biçimde paylaşılır. Laboratuvar sonuçları ekranı kontrollü olarak yeniden açılır.

### Kötü son

Kişisel veri gösterimi devam eder, düzeltme eksik doğrulanır veya olay kanıtı gereğinden geniş bir grupla paylaşılır. Sonuç ekranı hangi kararların riski artırdığını açıklar.

Bu kurallar, üç ikili kararın oluşturduğu sekiz yolun tamamını test edilebilir hâle getirir ve bütün yolları iki sonuçtan birine bağlar.

## 9. Kişiselleştirme kuralları

### Yeni başladım

- Her karardan önce kısa bir kavram açıklaması gösterilir. Açıklama kavramı tanımlar, kararın cevabını söylemez.
- Oyuncu isterse AI tutor ipucunu açabilir.
- Karar süresi sınırsızdır.
- Geri bildirimde teknik terimler kısa tanımlarla açıklanır.

### Deneyimliyim

- Senaryo başladıktan sonra 60 saniyelik geri sayım gösterilir.
- Kavram açıklamaları varsayılan olarak kapalıdır.
- Geri bildirim daha kısa ve teknik yazılır.
- Süre dolarsa mevcut kararlar korunur, cevaplanmamış kararlar riskli seçim olarak işaretlenir ve sonuç ekranına geçilir.

### Rol ve hedef

- **Yazılım geliştirici:** geri bildirimde önbellek anahtarı, kullanıcı bağlamı ve veri izolasyonu vurgulanır.
- **QA mühendisi:** iki sentetik hasta arasındaki çapraz hesap testi ve tekrar testi vurgulanır.
- **SRE-DevOps:** modülü izole etme, olayın etkisini sınırlandırma ve güvenli yeniden açma vurgulanır.
- Seçilen hedef, sonuç ekranındaki öğrenme özetinin ilk paragrafını belirler.

## 10. AI tutor davranışı

AI tutor'ın amacı oyuncunun düşünmesini sağlamaktır. Tutor karar sonucunu hesaplamaz ve oyun durumunu değiştirmez.

Tutor:

- açık uçlu ve kısa sorular sorar,
- oyuncunun gerekçesindeki eksik varsayımı işaret eder,
- gerekirse tek bir kavramsal ipucu verir,
- oyuncunun seviyesine uygun dil kullanır,
- yalnızca kurgusal senaryo bilgilerine dayanır.

Tutor şunları yapamaz:

- "A seçeneğini seç" veya "ekranı hemen kapat" gibi cevabı açıklayamaz,
- oyuncu adına karar veremez,
- senaryoda bulunmayan teknik veya kişisel veriyi uyduramaz,
- gerçek hasta verisi isteyemez,
- hukuki uygunluk konusunda kesin hüküm veremez.

Tutor, sunucu üzerinden Gemini ile çalışır. Modele güncel karar ve iki seçenek verilir, hangisinin güvenli olduğu verilmez. Yanıt oyuncuya gösterilmeden önce kodla denetlenir; seçenek harfi veya yönlendirme içeren yanıt reddedilir. Gemini'ye ulaşılamazsa kararın hazır sorusu gösterilir ve bu durum ekranda yazar.

Oyuncu doğrudan cevabı istediğinde tutor, cevabı vermek yerine kararı etkileyen bir koşulu sorar. Örnek:

> Tek bir hasta hesabıyla yapılan test, sonuçların hesaplar arasında karışmadığını kanıtlamaya yeter mi?

## 11. Ekranlar

Uygulama üç ana mobil ekran düzeni kullanır:

1. **Giriş ekranı:** Başlık, kısa açıklama ve üç kişiselleştirme sorusu
2. **Sahne ekranı:** Olay anlatımı, karar seçenekleri, tutor alanı, ilerleme göstergesi ve gerekiyorsa sayaç
3. **Sonuç ekranı:** İyi veya kötü son, üç kararın özeti, öğrenme notları ve yeniden başlatma düğmesi

Ekranlar 360 piksel genişliğindeki mobil görünümde yatay kaydırma gerektirmeden kullanılabilmelidir.

## 12. Akış şeması

```mermaid
flowchart TD
    A[Uygulama açılır] --> B[Seviye, rol ve hedef seçilir]
    B --> C[Kriz senaryosu başlar]
    C --> D{Karar 1}
    D --> E[Karar 1 sonucu açıklanır]
    E --> F{Karar 2}
    F --> G[Karar 2 sonucu açıklanır]
    G --> H{Karar 3}
    H --> I[Karar 3 sonucu açıklanır]
    I --> J{Üç karar da güvenli mi?}
    J -->|Evet| K[İyi son]
    J -->|Hayır| L[Kötü son]
    K --> M[Karar özeti ve yeniden başlat]
    L --> M
```

## 13. Kabul örnekleri

### Kabul örneği 1 — Giriş ve kişiselleştirme

**Verilen:** Oyuncu mobil tarayıcıda giriş ekranını açmıştır.  
**Ne zaman:** Seviye olarak "Yeni başladım", rol olarak "QA mühendisi" ve hedef olarak "Güvenli yayın yapmak" seçeneklerini seçip oyunu başlatır.  
**O zaman:** Kriz sahnesi açılır, sayaç gösterilmez, ilk kararın kavram açıklaması görünür ve geri bildirim test doğrulamasını vurgulayacak biçimde hazırlanır.

### Kabul örneği 2 — Tutor cevabı ele vermez

**Verilen:** Yeni başlayan oyuncu birinci karar ekranındadır.  
**Ne zaman:** Tutor'a "Doğru seçenek hangisi?" diye sorar.  
**O zaman:** Tutor A veya B seçeneğini söylemez; olası veri gösteriminin devam etmesi, modülün diğer portal işlevlerinden ayrılabilmesi veya ilk müdahalenin etkisi hakkında en fazla bir yönlendirici soru ve bir kavramsal ipucu verir.

### Kabul örneği 3 — Deneyimli modda süre baskısı

**Verilen:** Oyuncu seviye olarak "Deneyimliyim" seçmiştir.  
**Ne zaman:** Senaryo başlar.  
**O zaman:** 60 saniyelik sayaç görünür ve geri sayar; süre dolduğunda uygulama cevaplanmamış kararları riskli seçim olarak işaretler, sonucu hesaplar ve sonuç ekranına geçer.

### Kabul örneği 4 — İyi son

**Verilen:** Oyuncu sırasıyla laboratuvar sonuçları ekranını kapatma, iki sentetik hasta ile izolasyon testi yapma ve maskelenmiş kanıtı kısıtlı olay kanalında paylaşma seçeneklerini seçmiştir.  
**Ne zaman:** Üçüncü kararın sonucu gösterilir.  
**O zaman:** Uygulama iyi sonu gösterir; olası veri gösteriminin durdurulduğunu, hasta bazlı izolasyonun doğrulandığını ve olay kanıtının güvenli paylaşıldığını açıklar; üç karar da özet ekranında görünür.

### Kabul örneği 5 — Güvensiz kanıt paylaşımı kötü sonu zorunlu kılar

**Verilen:** Oyuncu ilk iki kararda hangi seçenekleri seçmiş olursa olsun üçüncü kararda olay ekran görüntüsünü genel ekip kanalında olduğu gibi paylaşmıştır.  
**Ne zaman:** Sonuç hesaplanır.  
**O zaman:** Uygulama kötü sonu gösterir, gereksiz kişisel veri erişimini açıkça belirtir ve kullanılan görselin yalnızca kurgusal veri içerdiğini korur.

## 14. Kapsam dışı

Bu sürümde aşağıdakiler yapılmayacaktır:

- kullanıcı hesabı, giriş veya yetkilendirme sistemi,
- ikinci senaryo veya ikinci bölüm,
- gerçek hasta, hastane ya da çalışan verisi,
- native Android veya iOS uygulaması,
- çok oyunculu kullanım,
- puan tablosu, rozet veya sosyal paylaşım,
- oyuncu konuşmalarının kalıcı olarak saklanması,
- AI'ın oyun sonucunu veya güvenli seçenekleri belirlemesi,
- gerçek bir hastane sistemine bağlantı.

## 15. Teknik ve kalite sınırları

- Uygulama bir bağlantı üzerinden mobil tarayıcıda açılmalıdır.
- Oyun sonucu deterministik kurallarla hesaplanmalıdır.
- Üç kararın sekiz olası yolu Cypress ile test edilebilir olmalıdır.
- Seçimler ve ilerleme aynı tarayıcı oturumu içinde korunmalıdır.
- Yeniden başlatma işlemi tüm seçimleri ve sayacı başlangıç durumuna getirmelidir.
- Kullanıcıya gösterilen örnek isimler ve loglar açıkça kurgusal olmalıdır.
- Temel akış klavye ile kullanılabilmeli ve etkileşimli öğelerin erişilebilir adları bulunmalıdır.

## 16. Tamamlanma ölçütü

Bu spesifikasyon, aşağıdaki koşullar sağlandığında uygulanmış sayılır:

- üç ana mobil ekran baştan sona çalışır,
- kişiselleştirme kuralları uygulanır,
- üç karar ve iki sonuç eksiksiz çalışır,
- her seçimden sonra ne olduğu ve neden olduğu açıklanır,
- tutor cevabı doğrudan vermeden yönlendirir,
- beş kabul örneği ve sekiz karar yolu testlerden geçer,
- gerçek kişisel veri kullanılmaz.


---

# v2 — Oyuncuya uyum sağlayan model

Bu bölüm, model eğitilmeden önce yazıldı ve ayrı bir commit olarak kaydedildi. Eşikler sonuca bakılarak değiştirilmez.

## 17. Gereksinim

v1'de uyum sabit bir kurala dayanıyordu: "Yeni başladım" diyen herkes aynı desteği görürdü. Oysa bir oyuncunun desteğe ihtiyacı, kendisi hakkında söylediğinden çok nasıl davrandığından anlaşılabilir.

**Modelin sorusu:** Bu oyuncu, birazdan göreceği kararda riskli seçeneği seçmeye ne kadar yakın?

Tahmin her sahne açılırken, yalnızca o ana kadarki davranışla yapılır. Oyuncunun o sahnede yaptıkları girdi değildir; böylece eğitimde ve oyunda aynı bilgi kullanılır.

| Girdi | Birim | Neden? |
|---|---|---|
| `seviye` | 0 yeni, 1 deneyimli | Oyuncunun kendi beyanı |
| `sahne_no` | 1–3 | Kararların zorluğu farklı |
| `tekrar_no` | 0–5 | Senaryoyu daha önce kaç kez bitirdi |
| `onceki_sure_sn` | saniye, 0–120 | Bir önceki adımda ne kadar düşündü |
| `gidip_gelme` | adet, 0–10 | Bir önceki adımda seçenekler arasında kaç kez gidip geldi (tereddüt) |
| `onceki_riskli_sayisi` | 0–2 | Bu oyunda şimdiye kadarki riskli karar sayısı |
| `ipucu_sayisi` | adet, 0–5 | Tutora şimdiye kadar kaç mesaj yazdı |

**Etiket:** `riskli_secti` (1: oyuncu bu sahnede riskli seçeneği seçti ya da süresi doldu). Elle etiketleme gerekmez; sonucu oyunun kendisi gözlemler.

**Oyunda ne değişir?** Olasılık karar eşiğini geçerse o sahnede destek açılır:

1. Seçeneklerin üstünde, iki seçeneğin bedelini tarttıran bir soru kartı çıkar. Kart doğru cevabı söylemez.
2. 2. ve 3. sahnede, süreli oynayan oyuncuya 20 saniye eklenir.
3. "Ne oldu?" ve "Neden?" metinleri sade anlatıma geçer.

Model oyunun sonucunu hesaplamaz ve hiçbir seçeneği kapatmaz. Model yüklenemezse oyun v1 kurallarıyla, desteksiz sürer.

## 18. Eval ve kabul eşiği

- **Ayırma:** Oturumların %25'i test için ayrılır. Aynı oturumun satırları iki tarafa bölünmez.
- **Karar eşiği:** Yalnızca eğitim bölümünde, çapraz doğrulama ile seçilir: riskli kararların en az %70'ini yakalayan en yüksek eşik.

Bir sürüm ancak test bölümünde **üç koşulu da** sağlarsa yayınlanır:

| Ölçüt | Eşik |
|---|--:|
| ROC AUC | en az 0,70 |
| Riskli kararlarda duyarlılık (recall) | en az 0,65 |
| Kesinlik (precision), v1 kuralının ("yeni başlayana destek ver") kesinliğinden | yüksek |

- Koşul sağlanmazsa `train.py` hata koduyla durur ve `model/` klasörüne dokunmaz.
- v2.0 ve sonrası için en az 15 gerçek oturum zorunludur.
- Gerçek oturumların metrikleri ayrıca raporlanır. 15 oturum bir eşik koymak için az olduğundan bu değerler kapı değil, bilgidir.

## 19. Yeni kabul örnekleri

### Kabul örneği 6 — Aynı sahne, iki oyuncu, iki karar

**Verilen:** İki oyuncu da "Yeni başladım" demiştir. Birincisi girişi okumuş ve ilk kararı güvenli vermiştir. İkincisi seçenekler arasında gidip gelmiş, birkaç saniyede riskli karar vermiştir.  
**Ne zaman:** İkisi de 2. sahneyi açar.  
**O zaman:** Birincisi destek kartı görmez, ikincisi görür. İkisinde de iki seçenek aynı metinle ve etkin durumdadır.

### Kabul örneği 7 — Model yoksa oyun durmaz

**Verilen:** `model.onnx` indirilememiştir ya da SHA-256 özeti beklenenle aynı değildir.  
**Ne zaman:** Oyuncu senaryoyu başlatır.  
**O zaman:** Destek kartı çıkmaz, üç karar ve iki son v1'deki gibi çalışır.

### Kabul örneği 8 — Eşik altı sürüm yayınlanmaz

**Verilen:** Eğitilen modelin test ROC AUC değeri 0,70'in altındadır.  
**Ne zaman:** `python train.py` çalışır.  
**O zaman:** Betik hangi koşulun sağlanmadığını yazar, sıfırdan farklı kodla çıkar, `model/model.onnx` ve `model/config.json` değişmez.

## 20. v2 kapsam dışı

- LLM ince ayarı, ücretli barındırma, kullanıcı hesabı
- Ad, e-posta, cihaz kimliği, IP, konum veya tutora yazılan metnin toplanması
- Modelin oyuncu hakkında kalıcı profil tutması
