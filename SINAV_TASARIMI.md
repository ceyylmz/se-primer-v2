# Sizinle uyumlanan sınav

## Fikir

Ezber ölçen soru herkese aynı tanımı sorar. Burada öğrenci bir **karar** verir ve son soru o karara göre değişir. Yanlış karar puanı bitirmez; ölçülen, kararın bedelini görüp görmediğidir. Hiçbir alt soru tanım istemez.

## Soru (45 dakika, kapalı kitap)

Bir hastane, tahlil sonucunun acil olup olmadığını işaretleyen küçük bir modeli telefona taşıyor. Python'da ve telefonda aynı `model.onnx` çalışıyor. 300 girdiyle karşılaştırıldı:

- 291 girdide fark `1e-7` civarında.
- 9 girdide fark `0,2` ile `0,4` arasında. Bu 9 hastanın hepsinde `yas` alanı boş.
- Eski sürümün 20 uçtan uca testi geçiyor.

Ekip lideri: *"Yüzde 97 uyum var, eski testler de geçiyor. Yayınlayalım."*

**1.** Yayınlar mısın? Bir cümleyle karar ver. *(5)*

**2.** 9 girdinin ortak yanı ne söylüyor? Hata modelde mi, çevresinde mi, tek deneyle nasıl ayırırsın? *(25)*

**3.** "Toleransı 0,5 yapalım, test geçsin." Kabul eder misin? Tolerans ne için vardır? *(20)*

**4.** Karşılaştırmada doğru kabul edilen Python da yanılıyorsa bu test yakalar mı? Neden? *(20)*

**5.** Eski 20 test bunu neden görmedi? Ekleyeceğin tek testi yaz: girdi, beklenen, tolerans. *(15)*

**6. (Kararına göre)** 1'deki kararının bir bedeli var. *(15)*

- *Evet* dediysen: ertesi sabah hastaneye yaşı sisteme girilmemiş bir hasta geliyor. Başına ne gelebilir? Uygulama hata vermediğine göre bunu nasıl fark edersin?
- *Hayır* dediysen: model 291 hastada doğru çalışıyordu ama kullanılamıyor. Bedeli kim öder? Gölge dağıtım bu bedeli nasıl azaltır?

## Beklenen kavramlar

| Soru | Beklenen | Çeldirici |
|---|---|---|
| 2 | Boş değer iki ortamda farklı dolduruluyor; modele giren sayılar karşılaştırılır | "Model yanlış eğitilmiş" |
| 3 | Tolerans kayan nokta farkı içindir; 0,3'lük fark anlam farkıdır | "Tolerans ne kadar büyükse sistem o kadar sağlam" |
| 4 | Parite, iki sistemin aynı olduğunu gösterir (doğrulama), doğru şeyi yaptığını göstermez (geçerleme) | "Python referans olduğu için doğrudur" |
| 5 | Regresyon testi bilinen davranışı korur; boş `yas` hiç denenmemiş | "Test sayısını artırmak yeter" |
| 1, 6 | İki kararın da bedeli var; gerekçe karardan çok puan alır | Yüzde 97'yi başarı saymak |

## Soruyu kendimde denedim

1'e ilk cevabım *evet* oldu. 6'yı konuşurken yaşı boş olan acil hastanın bekleyebileceğini görünce kararımı değiştirdim: **hayır, önce 9 satır düzeltilmeli; o riski üstlenemem.** 6. soruyu ilk okuyuşta tam anlamadığım için daha açık yazıldı. *(Taslağı ve düzenlemeyi Claude yaptı; cevaplar ve karar değişikliği bana ait.)*
