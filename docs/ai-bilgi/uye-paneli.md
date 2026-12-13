# Üye Paneli Rehberi

## Genel Bakış
Üye paneli Profil sayfasındadır (başlıkta profil simgesi). Üstte profil kartı; altında Siparişler, Favoriler, Yorumlar, Adresler, Ayarlar, Umay ve Görüş sekmeleri bulunur. Üye Umay'ı yalnızca üye konularında yardımcı olur: sipariş takibi, kargo, iade ve iptal, favoriler, yorumlar, adresler, Bakkal puanları, kuponlar, bildirim ayarları ve Pi ile ödeme. Muhasebe, stok ve ürün yönetimi satıcı paneline aittir; o konularda üye Umay'ı satıcı paneline yönlendirir.

## Profil Kartı
Profil fotoğrafı kamera simgesi ile değiştirilir. Ad ve Pi kullanıcı adı (@kullaniciadi) üstte görünür. Düzenle düğmesi ad düzenleme penceresini açar. Altındaki üç sayaç (Sipariş, Favori, Yorum) tıklanabilir; ilgili sekmeye götürür. Profil tamamlanma çubuğu fotoğraf, adres ve yorum durumunu gösterir. Pi Cüzdanı bölümünde toplam harcanan (π), Bakkal Puanı ve aktif kupon özeti görünür; puan ve kupon detayları ilgili sayfalardan açılır.

## Siparişler Sekmesi
Durum çipleri: Tümü, Hazırlanıyor, Kargoda, Teslim Edildi, İptal. Sipariş kartına dokununca ürünler, tutar, kargo takip numarası ve aşama göstergesi (Alındı → Hazırlanıyor → Kargoda → Teslim Edildi) açılır. Takip numarası PTT kargo takibine bağlanır. Kargoya verilmemiş (Hazırlanıyor) sipariş iptal edilebilir; iptal öncesi onay sorulur. Teslim edilen siparişe yorum yazılabilir, faturası indirilebilir ve sipariş paylaşılabilir. Tekrar Sipariş Ver düğmesi ürünleri sepete ekler. Sekmenin altında Güvenli Emanet (escrow) bilgisi ve Hızlı Tekrar Sipariş bölümü bulunur.

## Kargo Takibi
Kargo takip numarası yalnızca sipariş kargoya verildikten sonra oluşur. Takip numarasına dokunmak PTT'nin barkod sorgusunu açar. "Kargom nerede?" diye Umay'a sorarsan kargodaki siparişin ve takip numaran söylenir. Teslimat adresi ve telefon bilgisinin güncel olması teslimat için önemlidir.

## İade ve İptal
Teslimden itibaren 14 gün içinde iade talep edilebilir; kişiye özel üretilen ürünler kapsam dışındadır. Kargoya verilmemiş sipariş üye tarafından iptal edilebilir. Kargoya verilmiş sipariş iptal edilemez, iade sürecine girer. İade ve iptalde Umay önce ne yapılacağını anlatır, onayını bekler; kendi başına işlem yapmaz.

## Favoriler Sekmesi
Kaydedilen ürünler listelenir; "Tümünü Sepete Ekle" tek seferde hepsini sepete taşır. Ürün kartındaki kalp simgesi favoriye ekler veya çıkarır. Favori listesi üye panelinde saklanır, sayfa yenilense bile korunur. Tüm favoriler Favoriler sayfasından da görüntülenebilir.

## Yorumlar Sekmesi
Teslim edilen siparişler için ürün sayfasından veya sipariş detayından yorum yazılır; yıldız puanı ve metin girilir. Yazılan yorumlar bu sekmede listelenir, düzenlenebilir ve silinebilir. Yorumlar üye panelinde saklanır.

## Adresler Sekmesi
Adresler etiket (Ev/İş), ad soyad, telefon, şehir, ilçe ve açık adres bilgilerini içerir. Yeni adres ekleme, düzenleme ve silme buradan yapılır; bir adres varsayılan seçilebilir. Sipariş öncesi varsayılan adresin güncel olduğundan emin olunmalıdır. Adres değişiklikleri üye panelinde saklanır.

## Puanlar ve Kuponlar
Bakkal Puanı her alışverişte kazanılır; seviye ve puan geçmişi Puanlar sayfasında görünür. Aktif kuponlar özet kartta görünür; kuponlar Kampanyalar sayfasından incelenir ve ödeme adımında "Kupon kodu" alanına yazılarak uygulanır. Hediye kartı bakiyesi Hediye Kartı sayfasından sorgulanır.

## Ayarlar Sekmesi
Bildirim tercihleri (sipariş, mesaj, kampanya, haftalık özet) buradan açılır kapatılır. Güvenlik ayarları ve hesap silme de bu sekmededir. Verilerimi indir düğmesi üye verilerini JSON olarak dışa aktarır.

## Pi ile Ödeme
Tüm ödemeler yalnızca Pi (π) ile yapılır. Pi Browser üzerinden ödeme onaylanır; ödeme sunucuda onaylanıp tamamlandığında sipariş oluşur. Pi bakiyesi ve işlemler Pi cüzdanından takip edilir.

## Puan Seviyeleri ve Ödüller
Bakkal Puanı seviyeleri: Bronz (0–999 puan, alışveriş başına 1 puan), Gümüş (1.000–2.999 puan, 1,25 puan), Altın (3.000–7.999 puan, 1,5 puan, ayda 2 ücretsiz kargo hakkı), Platin (8.000+ puan, 2 puan, sınırsız kargo). Puan kazanma: 1π alışveriş = 1 puan (seviyeye göre çarpan uygulanır), yorum yazma = 20 puan, arkadaş daveti = 50 puan, doğum günü bonusu seviyeye göre değişir. Puanlar Puanlar sayfasındaki ödüllerle indirime çevrilebilir (örn. 200 puan = 5π, 1.000 puan = 35π indirim). Toplam harcanan tutar Pi Cüzdanı kartında görünür.

## Mesajlar ve Bildirimler
Satıcıya ürün sayfasından veya mağaza sayfasından mesaj gönderilebilir; cevaplar Mesajlar bölümüne düşer. Bildirimler sayfası sipariş durumu, mesaj ve kampanya bildirimlerini toplar. Bildirim tercihleri (sipariş, mesaj, kampanya, haftalık özet) Profil > Ayarlar sekmesinden yönetilir.

## Sepet ve Ödeme Adımları
Sepete ürün kartlarındaki Sepete Ekle düğmesiyle veya favorilerden tek dokunuşla ürün eklenir. Sepet sayfasında adet değiştirilebilir, toplam π tutarı ve kupon uygulanabilir. Ödemede Pi Browser onayı sonrası Güvenli Emanet devreye girer: tutar teslim onayına kadar emanette bekler.

## Güvenli Emanet (Escrow)
Güvenli Emanet, ödemenin satıcıya teslim onayından sonra aktarılmasını sağlar. Üye ödemesi emanete alınır; sipariş teslim edildiğinde tutar satıcıya geçer. Sorun yaşanırsa anlaşmazlık süreci üzerinden ilerlenir. Detay Siparişler sekmesinin altındaki Güvenli Emanet bölümünde görünür.

## Mağaza Takibi
Mağaza sayfasındaki Takip Et düğmesi satıcıyı takip eder; yeni ürün ve kampanyalardan haberdar olunur. Mobilde mağaza sayfasının altında sabit Takip Et / Mesaj çubuğu bulunur. Takip edilen mağazaların ürünleri ana sayfa keşif bölümlerinde öne çıkar.

## Görüş (Forum) Sekmesi
Üye panelindeki Görüş sekmesi üyelerin görüş ve öneri paylaştığı forumdur. Başlık ve mesaj ile yeni konu açılır, mevcut konulara katılım sağlanır. Satıcıların da kendi Görüş sekmesinden konu açabileceği satıcı forumuyla aynı altyapıyı kullanır.

## Hızlı Tekrar Sipariş
Siparişler sekmesinin altındaki Hızlı Tekrar Sipariş bölümü geçmiş siparişlerdeki ürünleri tek seferde sepete ekler. Sipariş kartındaki Tekrar Sipariş Ver düğmesi de aynı ürünü yeniden sepete taşır.
