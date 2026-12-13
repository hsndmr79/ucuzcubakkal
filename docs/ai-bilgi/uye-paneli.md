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
