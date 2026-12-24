import type { DecisionData, DecisionOption, UserGoal } from '../types.ts';

export const DECISIONS: DecisionData[] = [
  {
    id: 1,
    phaseTitle: 'İhlali sınırlandırma',
    question: 'Başka hastalara ait sonuçların göründüğüne ilişkin bildirim aldın. İlk müdahalen ne olacak?',
    context: 'Saat 09.10 itibarıyla üç kullanıcı hasta portalında kendilerine ait olmayan tahlil sonuçlarını gördüğünü bildirdi. Portalın diğer modülleri (randevu, reçete) etkilenmemiştir ve laboratuvar sonuçları ekranı bağımsız olarak kapatılabilir.',
    conceptTitle: 'Olay Sınırlandırma (Containment)',
    conceptDescription: 'Bir olayın kaç kişiyi ve hangi sistemleri etkilediğini sınırlı tutmaya yönelik adımlardır. Her sınırlandırma adımının, hizmeti kullanan kişiler için bir bedeli de vardır.',
    choices: {
      A: {
        id: 'A',
        label: 'Sonuç ekranını geçici olarak kapat',
        description: 'Portalın diğer bölümleri çalışır. Sonucunu bekleyen hastalar ekran açılana kadar sonuçlarını göremez.',
        isSafe: true,
      },
      B: {
        id: 'B',
        label: 'Ekranı açık bırakıp önce hatayı araştır',
        description: 'Hastalar sonuçlarına ulaşmaya devam eder. Ekip hatayı canlı sistem çalışırken inceler.',
        isSafe: false,
      },
    },
    feedback: {
      A: {
        whatHappened: {
          beginner:
            'Laboratuvar sonuçları ekranı geçici olarak kapatıldı. Portalın randevu ve doktor mesajları gibi diğer kısımları açık kalırken, başka hastaların tahlillerinin görünmesi anında durduruldu.',
          experienced:
            'Laboratuvar modülü devre dışı bırakıldı. Portal ingress trafiği ayrıştırıldı; aktif veri sızıntısı sıfırlandı, diğer mikroservisler kesintisiz çalışıyor.',
        },
        why: {
          beginner: {
            developer:
              'Önbellek anahtarı üzerinde çalışırken ve kullanıcı bağlamı eksikliğini giderirken, sistemin yanlış hastaların tahlillerini hafızadan çekip yeni kişilere göstermesi engellendi.',
            qa:
              'İki sentetik hasta hesabıyla yapılacak sonuç izolasyonu testlerine geçmeden önce hatalı ekran izole edildi; test ortamında stabil bir inceleme zemini sağlandı.',
            sre_devops:
              'Olayın etkisi sınırlandırıldı. Sadece sorunlu ekran kapatılarak krizin etki alanı (blast radius) kontrol altına alındı ve kontrollü yeniden açılışın ilk adımı atıldı.',
          },
          experienced: {
            developer:
              'Önbellek anahtarındaki kullanıcı bağlamı (patient_id) eksikliğini giderirken, TTL süresi dolmamış stale cache girdilerinin yeni oturumlara sızması önlendi.',
            qa:
              'Hatalı servis izole edildi. Canlı ortamdaki veri kirliliği durdurularak sentetik hesaplarla yapılacak çapraz sonuç izolasyonu testi için deterministik sınır çekildi.',
            sre_devops:
              'Olayın etkisi sınırlandırıldı. Modül bazlı kill-switch tetiklenerek blast radius minimize edildi; ekranın güvenli ve kontrollü olarak yeniden açılması planlandı.',
          },
        },
      },
      B: {
        whatHappened: {
          beginner:
            'Ekran açık bırakıldı. Hata araştırılırken geçen sürede portala giriş yapan 12 yeni hasta, kendilerine ait olmayan tahlil sonuçlarını görüntüledi.',
          experienced:
            'Ekran açık tutuldu. Kök neden analizi devam ederken 12 oturumda cross-tenant önbellek sızıntısı devam etti; veri ihlali boyutu katlandı.',
        },
        why: {
          beginner: {
            developer:
              'Önbellek anahtarında kullanıcı bağlamı bulunmadığı için hafızadaki yanlış hasta verisi, her yeni kullanıcı girişinde ekrana gelmeye devam etti.',
            qa:
              'İki sentetik hasta hesabıyla sonuç izolasyonu testi yapılıp doğrulanmadan önce ekran açık tutulduğu için canlı kullanıcılar test deneklerine dönüştü.',
            sre_devops:
              'Olayın etkisi sınırlandırılamadı. Etkilenen ekranı kapatmak yerine açık tutmak, krizin etki alanını kontrolsüzce büyüttü ve kontrollü açılış sürecini geciktirdi.',
          },
          experienced: {
            developer:
              'Önbellek anahtarında kullanıcı bağlamı ayrışımı yapılmadığından, shared cache hit oranı arttıkça farklı hasta kayıtları yeni oturumlara sızmaya devam etti.',
            qa:
              'İki sentetik hasta hesabıyla izolasyon testi doğrulanmadan canlı ortam açık bırakıldı; denetimsiz regresyon canlı trafikte yayıldı.',
            sre_devops:
              'Olayın etkisi sınırlandırılmadı. Blast radius kısıtlanmadığı için ihlal kontrolsüz büyüdü ve kontrollü yeniden açılış kriterleri tehlikeye girdi.',
          },
        },
      },
    },
    tutorQuestions: [
      'Canlı ortamda bir veri ihlali şüphesi varken araştırmaya devam etmek ile sızıntı kaynağını geçici olarak durdurmak arasında nasıl bir risk farkı vardır?',
      'Laboratuvar modülünün diğer portal işlevlerinden bağımsız kapatılabilmesi sana nasıl bir operasyonel avantaj sağlar?',
    ],
  },
  {
    id: 2,
    phaseTitle: 'Düzeltmeyi doğrulama',
    question: 'Önbellek anahtarına hasta kimliği eklendi. Ekranı yeniden açmadan önce düzeltmeyi nasıl doğrulayacaksın?',
    context: 'Yazılım ekibi önbellek anahtarını güncelledi. Şimdi sonuçların yalnızca doğru hasta hesabına ulaştığını ve önbelleğin hesaplar arasında veri sızdırmadığını canlıya almadan önce kanıtlamak gerekiyor.',
    conceptTitle: 'Önbellek ve İzolasyon Testi',
    conceptDescription: 'Önbellek, bir isteğin sonucunu saklar ve aynı anahtarla gelen sonraki isteklere onu verir. İzolasyon testi, bir kullanıcının verisinin başka bir oturuma taşınıp taşınmadığını sınar.',
    choices: {
      A: {
        id: 'A',
        label: 'Tek hesapta ekranın açıldığını kontrol edip yayımla',
        description: 'Birkaç dakika sürer. Hastalar sonuçlarına daha erken ulaşır.',
        isSafe: false,
      },
      B: {
        id: 'B',
        label: 'İki sentetik hasta ile izolasyon testini çalıştır',
        description: 'Yaklaşık 20 dakika sürer. Düzeltme bu sürede yayımlanmaz.',
        isSafe: true,
      },
    },
    feedback: {
      A: {
        whatHappened: {
          beginner:
            'Tek bir hesapla bakıldı ve sayfa sorunsuz açıldı sanıldı. Ancak canlıya geçildiğinde iki farklı hasta girdiğinde sonuçlar yine birbirine karıştı.',
          experienced:
            'Tekil hesap kontrolü yapıldı. Sayfa 200 OK döndü ancak cross-session veri izolasyonu test edilmediği için önbellek sızıntısı canlıya taşındı.',
        },
        why: {
          beginner: {
            developer:
              'Önbellek anahtarı ve kullanıcı bağlamı tek hesapla doğrulanamaz; çünkü tek hesap varken önbelleğin veriyi başka birine verip vermediği anlaşılamaz.',
            qa:
              'İki sentetik hasta hesabıyla yapılan sonuç izolasyonu testi atlandığı için kullanıcılar arası veri geçişi kritik bir test kör noktası olarak kaldı.',
            sre_devops:
              'Olayın etkisini sınırlandırma ve ekranın kontrollü olarak yeniden açılması hedefi aksadı; doğrulanmamış sürüm yeni bir krize yol açtı.',
          },
          experienced: {
            developer:
              'Tek kullanıcılı test, önbellek anahtarındaki kullanıcı bağlamının çoklu tenant ortamında çakışıp çakışmadığını denetleyemez.',
            qa:
              'İki sentetik hasta hesabıyla yapılan sonuç izolasyonu testi işletilmedi; çoklu oturum regresyon kapsamı olmadan canlıya çıkıldı.',
            sre_devops:
              'Doğrulama kriteri bypass edildi; ekranın kontrollü olarak yeniden açılması yerine güvensiz bir açılış yapılarak kesinti süresi uzatıldı.',
          },
        },
      },
      B: {
        whatHappened: {
          beginner:
            'Hasta-A ve Hasta-B isimli iki yapay test hesabı kullanıldı. Her iki hesabın da yalnızca kendi tahlil sonucunu gördüğü ve sonuçların birbirine karışmadığı doğrulandı.',
          experienced:
            'İki sentetik hasta oturumuyla paralel istekler atıldı. Önbellek anahtarı ayrışımı doğrulandı; sıfır cross-talk ile tam izolasyon kanıtlandı.',
        },
        why: {
          beginner: {
            developer:
              'Önbellek anahtarına hasta kimliği ve kullanıcı bağlamı eklendiği, böylece iki farklı hastanın aynı önbellek kaydını paylaşmadığı ispatlandı.',
            qa:
              'İki sentetik hasta hesabıyla yapılan sonuç izolasyonu testi, önbelleğin kullanıcılar arasında veri taşımadığını somut olarak gösterdi.',
            sre_devops:
              'Olayın etkisi sınırlandırıldıktan sonra düzeltme doğrulandı; ekranın kontrollü olarak yeniden açılması için gereken güvenlik kriteri sağlandı.',
          },
          experienced: {
            developer:
              'Önbellek anahtarının `cache_key(patient_id, result_id)` biçiminde kullanıcı bağlamını doğru yansıttığı ve oturumlar arası izolasyon sağladığı teyit edildi.',
            qa:
              'İki sentetik hasta hesabıyla yapılan sonuç izolasyonu testi, cross-account cache poisoning açığının kapandığını deterministik olarak kanıtladı.',
            sre_devops:
              'Sistem değişmezleri (invariants) doğrulandı; ekranın kontrollü olarak yeniden açılması için servis yeniden canlı trafiğe hazır hâle getirildi.',
          },
        },
      },
    },
    tutorQuestions: [
      'Tek bir hesapla yapılan test, önbelleğin iki farklı kullanıcının verisini birbirine karıştırmadığını kanıtlayabilir mi?',
      'Önbellek hatalarını yakalamak için oturumlar arası çapraz geçişi nasıl gözlemleyebilirsin?',
    ],
  },
  {
    id: 3,
    phaseTitle: 'Olay kanıtını paylaşma',
    question: 'Olay ekran görüntüsünü inceleme ekibiyle paylaşman gerekiyor. Görselde kurgusal hasta adı ve sonuç değerleri bulunuyor. Ne yapacaksın?',
    context: 'Hatanın kök neden analizini tamamlamak ve post-mortem raporunu hazırlamak için olay anına ait bir ekran görüntüsünü ekip arkadaşlarına iletmen gerekiyor.',
    conceptTitle: 'Veri Minimizasyonu ve En Az Yetki',
    conceptDescription: 'Veri minimizasyonu, bir iş için gereken en az kişisel verinin kullanılmasıdır. En az yetki, bir bilgiye kimin gerçekten ihtiyacı olduğunu sorar.',
    choices: {
      A: {
        id: 'A',
        label: 'Verileri maskele ve kısıtlı olay kanalında paylaş',
        description: 'Hazırlamak zaman alır. Görseli yalnızca olaya bakan ekip görür.',
        isSafe: true,
      },
      B: {
        id: 'B',
        label: 'Görseli genel ekip kanalında olduğu gibi paylaş',
        description: 'Hemen gönderilir. Yardım edebilecek kişi sayısı artar.',
        isSafe: false,
      },
    },
    feedback: {
      A: {
        whatHappened: {
          beginner:
            'Ekran görüntüsündeki hasta adı ve tahlil değerleri kapatıldı (maskelendi). Görsel sadece olayı çözen kısıtlı ekip kanalına yüklendi.',
          experienced:
            'Kanıttaki PII/PHI alanları redact edildi. Görsel yalnızca yetkilendirilmiş kısıtlı olay kanalında paylaşılarak erişim sınırlandırıldı.',
        },
        why: {
          beginner: {
            developer:
              'Önbellek anahtarı ve HTTP başlıkları teknik inceleme için yeterlidir; hastanın adı veya özel tahlil sonuçları olmadan da kod düzeltilebilir.',
            qa:
              'İki sentetik hasta hesabıyla yapılan sonuç izolasyonu testinin ardından kanıtlar da test etiğine ve veri gizliliği kurallarına uygun arşivlendi.',
            sre_devops:
              'Olayın etkisini sınırlandırma disiplini kanıt paylaşımında da korundu; yetkisiz erişimler engellenerek kontrollü süreç tamamlandı.',
          },
          experienced: {
            developer:
              'Hata analizi için gereken HTTP header ve cache metadata korundu; payload içindeki hassas kullanıcı bağlamı gereksiz ifşadan korundu.',
            qa:
              'İki sentetik hasta hesabıyla yapılan sonuç izolasyonu testinin kanıtları ve audit logları regülasyonlara uygun şekilde kısıtlı tutuldu.',
            sre_devops:
              'Olayın etkisini sınırlandırma ve en az yetki (least privilege) kuralı uygulandı; ikincil bir iç güvenlik ihlali önlenerek kontrollü süreç tamamlandı.',
          },
        },
      },
      B: {
        whatHappened: {
          beginner:
            'Maskelenmemiş ekran görüntüsü herkesin görebildiği genel kanala atıldı. Şirketteki 65 personel hastanın tahlil sonuçlarını gereksiz yere gördü.',
          experienced:
            'Maskelenmemiş kanıt genel kanala iletildi. Yetkisiz 65 çalışan hassas sağlık verisine erişti; olay içi ikincil sızıntı meydana geldi.',
        },
        why: {
          beginner: {
            developer:
              'Önbellek anahtarı ve hata kodları aranırken hasta verisi korunamadı; kurgusal da olsa gerçek dünyada bu durum ağır bir veri güvenliği cezası doğurur.',
            qa:
              'İki sentetik hasta hesabıyla yapılan sonuç izolasyonu testi başarılı olsa bile kanıtın denetimsiz paylaşılması test gizliliğini ihlal etti.',
            sre_devops:
              'Olayın etkisini sınırlandırma prensibi çiğnendi; kısıtlı kanal yerine genel kanal kullanılarak krizin etki alanı şirket geneline yayıldı.',
          },
          experienced: {
            developer:
              'Debug sürecinde kullanıcı bağlamı ve veri minimizasyonu gözetilmedi; teknik inceleme bahanesiyle gereksiz veri ifşası yapıldı.',
            qa:
              'İki sentetik hasta hesabıyla yapılan sonuç izolasyonu testinin verileri denetimsiz ortama sızdırılarak regülasyon uyumu riske atıldı.',
            sre_devops:
              'Olayın etkisini sınırlandırma ilkesi ihlal edildi; kısıtlı olay kanalı yerine genel kanala veri taşınarak blast radius şirket içine genişletildi.',
          },
        },
      },
    },
    tutorQuestions: [
      'Bu görseldeki hangi bilgiler hatanın nedenini bulmaya yarar, hangileri yaramaz?',
      'Görseli kimler görecek ve her birinin hangi bilgiye ihtiyacı var?',
    ],
  },
];

export const GOAL_LEARNING_NOTES: Record<UserGoal, { title: string; note: string }> = {
  contain_crisis: {
    title: 'Yeni kişisel veri gösterimlerinin hızla durdurulması',
    note: 'Krizi sınırlandırmak için temel kural: Bir sızıntı tespit edildiğinde, kök neden analizi devam ederken yeni kişisel veri gösterimlerini hızla durdurmak ilk önceliktir. Sistemi açık tutarak araştırma yapmak zararın büyümesine neden olur.',
  },
  safe_release: {
    title: 'Düzeltmenin iki farklı sentetik hesapla doğrulanması',
    note: 'Güvenli yayın yapmanın temel kuralı: Önbellek ve kullanıcı bağlamı içeren düzeltmelerde tek hesapla yapılan kontroller yanıltıcıdır. Düzeltme canlıya alınmadan önce mutlaka iki farklı sentetik hasta hesabıyla çapraz izolasyon testinden geçirilmelidir.',
  },
  protect_data: {
    title: 'Olay kanıtının maskelenmesi ve erişimin sınırlandırılması',
    note: 'Veriyi korumanın temel kuralı: Olay müdahale kanıtları da kişisel veri güvenliği kapsamındadır. Ekran görüntüleri ve loglar maskelenmeli, paylaşım yalnızca kısıtlı olay kanalıyla sınırlandırılmalıdır.',
  },
};

/** Güvenli seçenek her kararda aynı harf değildir; harfe değil isSafe alanına bakılır. */
export const isSafeChoice = (decision: DecisionData, choice: DecisionOption) => decision.choices[choice].isSafe;
export const riskyOption = (decision: DecisionData): DecisionOption => (decision.choices.A.isSafe ? 'B' : 'A');
