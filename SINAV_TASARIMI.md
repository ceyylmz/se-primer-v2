# Sizinle uyumlanan sınav

> Taslak: Bu metni Claude hazırladı. Teslimden önce kendi görüşünüze göre düzenleyin.

## Fikir

Ezber ölçen soru herkese aynı tanımı sorar. Uyumlanan sınavda senaryo aynı kalır, ama öğrenci bir **karar** verir ve sonraki soruları o kararın içinden çözer. Yanlış karar puanı bitirmez; asıl ölçülen, kararın bedelini görüp görmediğidir. Kâğıtta uyumu, öğrencinin kendi cevabına bağlı alt sorular sağlar.

## Soru (45 dakika, kapalı kitap)

Bir hastane, tahlil sonucunun acil olup olmadığını işaretleyen küçük bir modeli telefona taşıyor. Python'daki eğitim ortamında ve telefonda aynı `model.onnx` çalışıyor. 300 girdiyle karşılaştırma yapıldı:

- 291 girdide fark `1e-7` civarında.
- 9 girdide fark `0,2` ile `0,4` arasında. Bu 9 hastanın hepsinde `yas` alanı boş.
- Eski sürümün 20 uçtan uca testi geçiyor.

Ekip lideri: *"Yüzde 97 uyum var, eski testler de geçiyor. Yayınlayalım."*

**1.** Yayınlar mısın? Bir cümleyle karar ver. *(5)*
**2.** 9 girdinin ortak yanı sana ne söylüyor? Hatanın modelde mi, modelin çevresinde mi olduğunu tek bir deneyle nasıl ayırırsın? *(25)*
**3.** Biri "toleransı 0,5 yapalım, test geçsin" dedi. Tolerans neyi hoş görmek için vardır, neyi görmemek için? *(20)*
**4.** Python bu testte kahin sayılıyor. Kahin de yanılıyorsa bu test bunu yakalar mı? Yakalamıyorsa hangi soruyu yanıtsız bırakır? *(20)*
**5.** Eski 20 test neden bu hatayı görmedi? Bir daha kaçmaması için ekleyeceğin tek testi yaz: girdi, beklenen, tolerans. *(15)*
**6. (Kararına göre)** 1'de *evet* dediysen: ertesi sabah hangi hasta zarar görür ve bunu nasıl fark edersin? *Hayır* dediysen: yayını geciktirmenin bedelini kim öder ve bu bedeli gölge dağıtımla nasıl azaltırsın? *(15)*

## Beklenen kavramlar

| Soru | Beklenen | Çeldirici |
|---|---|---|
| 2 | Eksik değerin iki ortamda farklı doldurulması. İki tarafa modele giren sayıyı yazdırmak | "Model yanlış eğitilmiş" |
| 3 | Tolerans kayan nokta farkı içindir; 0,3'lük fark anlam farkıdır | "Tolerans ne kadar büyükse sistem o kadar sağlam" |
| 4 | Parite, iki sistemin aynı olduğunu gösterir (doğrulama), doğru şeyi yaptığını göstermez (geçerleme) | "Python referans olduğu için doğrudur" |
| 5 | Regresyon testi bilinen davranışı korur; boş `yas` hiç denenmemiş | "Test sayısını artırmak yeter" |
| 1, 6 | İki kararın da bedeli var; gerekçe karardan çok puan alır | Yüzde 97'yi başarı saymak |

## Neden ezberle çözülmez?

Hiçbir alt soru tanım istemiyor. "Diferansiyel test nedir?" cevabını bilen ama 9 satırın ortak yanını görmeyen öğrenci 2'de takılır. 6. soru, öğrencinin kendi kararını savunmasını ister; bu yüzden iki öğrencinin kâğıdı aynı olamaz.
