# Ucuzcubakkal Ödeme ve Komisyon Bilgileri

## Pi ile Ödeme
Tüm satışlar yalnızca Pi (π) kripto para birimi üzerinden gerçekleşir.
Müşteri Pi Browser üzerinden ödemeyi onaylar; ödeme sunucuda onaylanıp
tamamlandığında sipariş oluşur.
Fiyatlar π cinsinden gösterilir ve sepete eklenen ürünlerin tutarı π olarak hesaplanır.

## Komisyon
Platform komisyonu %10'dur. Satış tutarının %90'ı satıcıya π olarak aktarılır.
Komisyon simülatörüyle kazanç önceden hesaplanabilir.
Satıcı panelindeki aylık kazanç hedefi kartı, π cinsinden ilerlemeyi gösterir.

## Ödeme Akışı (Teknik)
1. Müşteri Pi hesabıyla doğrulanır.
2. Ödeme Pi Browser üzerinden oluşturulur.
3. Sunucu ödemeyi Pi API ile onaylar (approve).
4. İşlem zincire yazıldıktan sonra sunucu ödemeyi tamamlar (complete).
5. Tamamlanan ödeme siparişe bağlanır, satıcıya aktarım başlar.

## Kargo Ücreti
Kargo tutarı sepette ve ödeme adımında ayrıca gösterilir.
Ücretsiz kargo seçeneği bulunan ürünlerde ayrıca belirtilir.

## Kâr, Zarar ve Komisyon Takibi
Net kâr hesabı: Toplam gelir − ürün maliyeti − komisyon (%10) − giderler (kargo/paketleme).
Ürün bazında kâr; satış adedi × (fiyat − birim maliyet) − komisyon ile bulunur.
Komisyon, her ürünün gelirinin %10'u olarak ayrı ayrı takip edilir.
En kârlı ürün, net kârı en yüksek olan üründür; marj yüzde olarak
net kârın gelire oranıdır. Zarar edilen ürünlerde fiyat, maliyet veya
gider kalemleri gözden geçirilmelidir.
