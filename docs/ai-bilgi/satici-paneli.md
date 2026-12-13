# Ucuzcubakkal Satıcı Paneli Bilgi Kaynağı

## Ürünlerim
Yeni ürün eklemek için "Ürünlerim" sekmesinden "Yeni Ürün Ekle" kullanılır.
Ürün bilgileri: ad, açıklama, fiyat (π cinsinden), stok adedi, kategori ve görsel.
Fiyatlar satır içi düzenlemeyle güncellenebilir. Toplu işlemlerle ürünler
"Aktif Yap", "Taslağa Al" veya "Sil" yapılabilir.
Ürün durumları: Aktif (yayında), Taslak (gizli), Beklemede (admin onayı).
Stok 5 adedin altına düşen ürünler için panel otomatik uyarı verir.
Ürün fotoğrafları gerçek, net ve aydınlık olmalıdır; görseli iyi ürünler
listede ve aramada daha üstte görünür.

## Siparişler
Yeni siparişler "Hazırlanıyor" durumunda gelir. Kargo takip numarası girilerek
sipariş "Kargoda" durumuna alınır. Teslimattan sonra "Teslim Edildi" işaretlenir.
Sipariş detayında müşteri notu ve kargo bilgileri görüntülenebilir.

## Analitik
Günlük, haftalık ve aylık satış grafiği ile toplam gelir, sipariş sayısı ve
görüntülenme istatistikleri Analitik sekmesinde izlenir.
Aylık π hedefi belirlenebilir ve ilerleme takip edilebilir.

## XML Feed
XML Feed sekmesinden URL ile feed bağlanabilir ya da XML dosyası yüklenebilir.
Zorunlu etiketler: product_name, price_pi, stock, category.
Otomatik güncelleme saatlik, günlük veya haftalık seçilebilir.
Örnek ürün kaydı:
<product>
  <product_name>El Dokuma Kilim Yastık</product_name>
  <price_pi>125</price_pi>
  <stock>8</stock>
  <category>Ev & Yaşam</category>
</product>

## Mağaza Düzenle
Mağaza adı, açıklaması, kapak fotoğrafı, logo ve tema seçimi buradan yapılır.
Kategori sıralama ve sosyal medya bağlantıları (Instagram, Facebook, X) eklenebilir.
Mağaza, Pi kullanıcı adıyla (@kullaniciadi) tanınır.

## Profil ve Araçlar
Profil sekmesinden iletişim bilgileri güncellenir, tatil modu açılıp kapatılabilir.
Panel araçları: CSV ile toplu içe aktarım, toplu fiyat güncelleme, kupon üretici,
mağaza videosu, satıcı sertifikası ve otomatik çeviri.

## Ekran Ekran Panel Rehberi

### Ürünlerim Ekranı
Üstte ürün arama, "XML ile Yükle" ve "Yeni Ürün" butonları bulunur.
Tablo sütunları: Görsel, Ürün, Fiyat, Stok, Satış, Görüntülenme, Durum, İşlem.
Her satırda kopyala, düzenle ve sil işlemleri vardır. Fiyat satır içinde
düzenlenebilir. Birden fazla ürün seçilip toplu aktif/taslak/silme yapılabilir.
Stok 5 altında olan ürünler için kritik stok uyarı bandı görünür.
Alt bölümde toplu araçlar bulunur: CSV içe aktarım, toplu fiyat güncelleme,
kupon üretici, paket ürünler ve SEO Meta editörü (mevcut ürünler için
meta başlık/açıklama/anahtar kelime düzeni ve Google önizlemesi).

### Yeni Ürün Penceresi
Alanlar: Ürün Adı, Açıklama, Fiyat (π), Stok Adedi, Ana Kategori,
Alt Kategori, Ürün Fotoğrafları (en az 1, en fazla 6) ve video.
SEO bölümünde SEO Başlığı, Meta Açıklama, Ürün Bağlantısı (slug),
Ürün Etiketleri ve schema.org önizlemesi vardır. "Otomatik Doldur"
butonu bu alanları ürün adı ve kategoriden üretir.
SEO başlığı Google'da görünür; etiketler site içi arama içindir, ikisi farklıdır.

### Siparişler Ekranı
Filtre çipleri: Tümü, Bekliyor, Gönderildi, Teslim Edildi.
"CSV İndir" butonu siparişleri dışa aktarır. Satıra tıklayınca sipariş
geçmişi zaman çizelgesi ve müşteri notu açılır. Durum butonları:
Gönder (kargoya verildi) ve Teslim Et. Kargo takip numarası burada girilir.

### Analitik Ekranı
Satış Analitiği başlığı altında dört kart görünür: Bu Ay Görüntülenme,
Dönüşüm Oranı, Tekrar Müşteri yüzdesi ve Ortalama Sipariş tutarı (π).
Altında tıklanabilir günlük bar grafik vardır; güne tıklayınca o günün
detayı seçilir.

### XML Feed Ekranı
XML Feed Yönetimi ekranından feed URL kaydedilir veya XML dosyası yüklenir.
"Yeni XML Feed Ekle" penceresinde Feed URL'si ve güncelleme sıklığı
(saatlik/günlük/haftalık) belirlenir. Sistem stok ve fiyatları otomatik günceller.

### Mağaza Düzenle Ekranı
Mağaza Adı, Konum (Şehir/Ülke), açıklama (150 karakter sayacı), logo ve kapak
yükleme, hazır temalar (Modern, Vintage, Minimalist, Natural gibi tema kartları),
kategori sıralama (sürükle-bırak) ve Sosyal Medya & Web alanları
(Website, Instagram, Facebook, X) bulunur. Önizleme ve kaydetme buradadır.

### Profil Ekranı
Vitrin Videosu kartı mağaza videosu ekler. Otomatik Tercüme kartı ürün
metinlerini çevirir. Tatil Modu kartı mağazayı geçici kapatır.
Stok Uyarı Ayarları kartından uyarı eşiği seçilir. Atölye Bilgileri
formu kaydet düğmesiyle güncellenir.

### AI Asistan ve Forum Sekmeleri
AI Asistan sekmesi bu sohbetin panel içindeki hâlidir; muhasebe, kargo,
yorum ve raporları buradan da sorabilirsin.
Görüş sekmesi satıcıların birbirine görüş ve öneri paylaştığı forumdur;
yeni konu başlık ve mesaj ile açılır.
