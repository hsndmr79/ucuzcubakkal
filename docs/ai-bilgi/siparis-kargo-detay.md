# Ucuzcubakkal Sipariş ve Kargo Akışı

## Sipariş Durumları
1. Hazırlanıyor: ödeme tamamlandı, satıcının hazırlamasını bekliyor.
2. Kargoda: takip numarası girildi, yola çıktı.
3. Teslim Edildi: müşteriye ulaştı.
4. İade sürecinde: iade talebi açıldı veya tamamlandı.

## Satıcı Yapması Gerekenler
- Hazırlanıyor durumundaki siparişi belirtilen sürede kargoya ver.
- Kargo takip numarasını panele gir; müşteri bu numarayı sipariş
  detayından takip eder.
- Müşteri notu (hediye paketi, renk tercihi gibi) sipariş detayında görünür.
- Gecikme olursa müşteriye panel mesajlarından önceden bilgi ver.

## Kargo Bekleyen Siparişler
Kargoya verilmeyi bekleyen siparişler Siparişler sekmesinde
"Hazırlanıyor" durumunda listelenir. Bunlar her gün kontrol edilmelidir.

## İade Akışı
Teslimden itibaren 14 gün içinde iade talep edilebilir (kişiye özel
ürünler hariç). Ürün satıcıya ulaştığında kontrol edilir ve onaylanırsa
tutar π olarak iade edilir. Kargoya verilmemiş siparişler iptal edilebilir.
