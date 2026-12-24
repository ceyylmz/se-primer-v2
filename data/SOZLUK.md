# Veri sözlüğü: `oturumlar.csv`

Her satır bir karardır. Bir oturum üç satırdır (`sahne_no` 1, 2, 3). Bütün değerler, oyuncu o sahneyi **açtığı anda** bilinenlerdir; tek istisna sonuç sütunu `riskli_secti`dir.

| Sütun | Tür, birim | Anlamı |
|---|---|---|
| `oturum_id` | metin | Rastgele oturum kimliği. Gerçekte `g-` + 12 onaltılık hane, sentetikte `s` + sıra |
| `katilimci_id` | metin | Rastgele katılımcı kimliği. Aynı kişinin oturumlarını eğitim ve testte ayırmak için gerekir; kişiyi tanımlamaz |
| `seviye` | 0 / 1 | 0: "Yeni başladım", 1: "Deneyimliyim" |
| `sahne_no` | 1–3 | Karar numarası |
| `tekrar_no` | adet, 0–5 | Bu katılımcının daha önce bitirdiği oyun sayısı; 5, "5 ve üzeri" demektir |
| `onceki_sure_sn` | saniye, 0–120 | 1. sahnede giriş ekranında geçen süre; 2. ve 3. sahnede bir önceki kararı vermek için geçen süre. Geri bildirimi okuma süresi dahil değildir |
| `gidip_gelme` | adet, 0–10 | Önceki adımda daha önce baktığı bir seçeneğe geri dönme sayısı (fare veya klavye odağı; dokunmatikte çoğunlukla 0) |
| `onceki_riskli_sayisi` | adet, 0–2 | Bu oturumda daha önce verilen riskli karar sayısı |
| `ipucu_sayisi` | adet, 0–5 | Bu oturumda tutora daha önce yazılan mesaj sayısı. Mesaj metni kaydedilmez |
| `riskli_secti` | 0 / 1 | **Hedef.** 1: riskli seçeneği seçti ya da son kararda süresi doldu |
| `kaynak` | `gercek` / `sentetik` | Satırın nereden geldiği |

## Toplama kuralları

- Gerçek veri yalnızca `/?veri=1` adresinden, katılımcının onayıyla toplanır. Ad, e-posta, cihaz bilgisi, IP ve konum toplanmaz.
- Veri toplanırken model desteği kapalıdır; açık olsaydı ölçmek istediğimiz davranışı değiştirirdi.
- Yarım kalan oturumlar alınmaz. Süresi 1. veya 2. kararda dolan süreli oyunlar da bu yüzden dışarıda kalır; veri, süreyi yetiştiren oyunculara doğru biraz yanlıdır.
- İlk iki kararının ortalaması 3 saniyenin altında olan oturumlar normalde alınmaz; bu sürede sahne metni okunamaz. `veri_ekle.py --hizli-dahil` bu kuralı bilerek kapatır.
- Kayıtlar katılımcının tarayıcısında durur ve `veri_ekle.py` ile eklenir. Betik biçime uymayan dosyayı reddeder.
- `sentetik` satırların kuralı ve tohumu `sentetik.py` içindedir (400 oturum, tohum 42).

## Bu veri kümesindeki gerçek oturumların kalitesi: düşük

15 gerçek oturum (45 karar) 24 Aralık 2026'da toplandı ve `--hizli-dahil` ile eklendi.

- **Kararlar okunmadan verildi.** Ölçülen 30 karar süresinin ortancası 0,6 saniye, 27'si 1 saniyenin altında.
- **Katılımcı kimlikleri kişilerle eşleşmiyor.** Oyunları 5 kişi oynadı, ama her kişide "Yeni katılımcı" düğmesine basılmadığı için dosyada 3 kimlik var (9, 4 ve 2 oturum). Hangi oturumun kime ait olduğu bilinmediğinden kimlikler sonradan düzeltilmedi.
- Bu yüzden `tekrar_no` da güvenilir değildir: ilk kez oynayan biri, önceki kişinin sayacını devralmış olabilir. `train.py` çıktısındaki "katılımcı dışarıda bırakarak" ölçümü de kişileri tam ayıramaz.
- Riskli seçim oranı 0,71.
- Tutora hiç yazılmadı, gidip gelme bir kez görüldü.

Bu satırlar gerçekten oynanmış oyunlardır, ama düşünülerek verilmiş kararları temsil etmez. Bu yüzden yayındaki v1.0 modelinin eğitiminde **kullanılmadılar**. Üç saniye kuralı da bu toplamadan sonra eklendi.
