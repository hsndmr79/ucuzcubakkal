# Ucuzcubakkal Ürün Yaşam Döngüsü

## Ürün Ekleme
Ürünlerim sekmesinden "Yeni Ürün Ekle" kullanılır. Alanlar:
ürün adı, açıklama, fiyat (π), stok adedi, kategori, alt kategori ve görsel.
Görseller gerçek, net ve aydınlık olmalıdır; ilk görsel listede görünür.

## Durumlar
- Aktif: ürün yayında ve satılabilir durumdadır.
- Taslak: gizlidir, müşteri göremez. Yayına almak için "Aktif Yap" kullanılır.
- Beklemede: admin onayı bekler.
Ürün görünmüyorsa önce durumu kontrol et: taslakta ise aktif yap,
beklemede ise onay sürecini bekle.

## Fiyatlandırma
Fiyat π cinsinden yazılır. Komisyon %10'dur; net kazanç hedefi için
Fiyat = Hedef net / 0,90 formülü kullanılır.
Toplu fiyat aracıyla birden çok ürünün fiyatı aynı anda güncellenebilir.
Satır içi düzenlemeyle tek ürünün fiyatı anında değiştirilir.

## Stok Yönetimi
Stok 5 adedin altına düşünce panelde uyarı çıkar.
Stokta olmayan ürün aktif bırakılmamalıdır; ya stoğu güncelle
ya da ürünü taslağa al. Stok adedi her satışta otomatik azalır.

## Toplu Aktarım
CSV içe aktarım aracı paneldedir: ürün adı, fiyat (π), stok ve kategori
sütunlarını içeren dosya yüklenir. XML feed ile de bağlantı ya da
dosya üzerinden ürünler aktarılabilir; zorunlu etiketler product_name,
price_pi, stock ve category alanlarıdır.
