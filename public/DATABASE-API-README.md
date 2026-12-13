# Ucuzcu Bakkal - Veritabanı ve API Entegrasyonu

## Özet

Bu proje artık **profesyonel bir PHP + MySQL e-ticaret platformu** oldu. cPanel'de barındırılan ucuzcubakkal.com domaininde:

- **Frontend**: HTML/CSS/JavaScript (Alıcı, Satıcı, Admin panelleri)
- **Backend**: PHP API endpoints
- **Database**: MySQL (15 tablo)
- **Authentication**: Session-based (PHP)

---

## Oluşturulan Dosyalar

### Veritabanı
- `scripts/01-database-setup.sql` - MySQL schema (15 tablo)

### PHP API Endpoints (Backend)
```
/public/api/
  ├── config.php           - Veritabanı bağlantısı
  ├── users.php           - Kayıt, Giriş, Profil (5 endpoint)
  ├── products.php        - Ürün Yönetimi (4 endpoint)
  ├── orders.php          - Sipariş İşlemleri (3 endpoint)
  └── cart.php            - Sepet Yönetimi (4 endpoint)
```

### JavaScript Helper
- `js/api-integration.js` - Frontend'den API çağırma (10 fonksiyon)

### HTML Frontend (Halihazırda var)
- `index.html` - Ana sayfa
- `customer-dashboard.html` - Alıcı paneli
- `seller-dashboard.html` - Satıcı paneli
- `admin.html` - Admin paneli (39 bölüm)
- `advanced-search.html` - Arama sistemi
- `cart-checkout.html` - Sepet ve ödeme
- `messaging-chat.html` - Chat sistemi

---

## Kurulum Adımları (cPanel'de)

### 1. Veritabanı Hazırlama
```
cPanel → MySQL Databases → Create New Database
```
- Database adı: `ucuzcu_bakkal`
- Username: `ucuzcu_user`
- Password: `Güvenli_Şifre_123`

### 2. SQL Script Çalıştırma
```
cPanel → phpMyAdmin → Import → 01-database-setup.sql
```

### 3. config.php Güncelleme
```php
define('DB_USER', 'ucuzcu_user');
define('DB_PASS', 'Güvenli_Şifre_123');
define('DB_NAME', 'ucuzcu_bakkal');
```

### 4. Dosyaları Upload Etme
```
public_html/
  ├── api/
  │   ├── config.php
  │   ├── users.php
  │   ├── products.php
  │   ├── orders.php
  │   └── cart.php
  ├── js/
  │   └── api-integration.js
  ├── index.html
  ├── customer-dashboard.html
  ├── seller-dashboard.html
  └── ... (diğer HTML dosyaları)
```

### 5. İzinleri Ayarlama
```
/api klasörü: 755
/js klasörü: 755
```

---

## API Endpoints

### Users API (`/api/users.php`)

#### KAYIT
```
POST /api/users.php?action=register
Body: { username, email, password, user_type: "buyer" }
```

#### GİRİŞ
```
POST /api/users.php?action=login
Body: { email, password }
```

#### PROFIL GÖRÜNTÜLE
```
GET /api/users.php?action=get_profile&user_id=1
```

#### PROFIL GÜNCELLE
```
POST /api/users.php?action=update_profile
Body: { phone, address, pi_wallet }
```

#### ÇIKIŞ
```
GET /api/users.php?action=logout
```

---

### Products API (`/api/products.php`)

#### ÜRÜN LİSTESİ
```
GET /api/products.php?action=list&category=elektronik&search=telefon&limit=20
```

#### ÜRÜN DETAY
```
GET /api/products.php?action=detail&product_id=5
```

#### ÜRÜN EKLE (Satıcı)
```
POST /api/products.php?action=create
Body: { product_name, description, category, price, stock, image_url }
```

#### ÜRÜN GÜNCELLE (Satıcı)
```
POST /api/products.php?action=update
Body: { product_id, price, stock }
```

---

### Orders API (`/api/orders.php`)

#### SİPARİŞ OLUŞTUR
```
POST /api/orders.php?action=create
Body: { shipping_address, payment_method }
```

#### SİPARİŞLERİM
```
GET /api/orders.php?action=my_orders
```

#### SİPARİŞ DURUMU GÜNCELLE
```
POST /api/orders.php?action=update_status
Body: { order_id, status: "shipped" }
```

---

### Cart API (`/api/cart.php`)

#### SEPETE EKLE
```
POST /api/cart.php?action=add
Body: { product_id, quantity }
```

#### SEPETİ GÖRÜNTÜLE
```
GET /api/cart.php?action=view
```

#### SEPETTEN ÇIKAR
```
POST /api/cart.php?action=remove
Body: { cart_item_id }
```

#### SEPETİ TEMIZLE
```
POST /api/cart.php?action=clear
```

---

## Frontend Entegrasyonu Örneği

### HTML'de Ürün Listesi Yükle
```html
<div id="products"></div>

<script src="js/api-integration.js"></script>
<script>
// Sayfa yüklendiğinde ürünleri getir
async function loadProducts() {
  const products = await getProducts('elektronik');
  const html = products.map(p => `
    <div>
      <h3>${p.product_name}</h3>
      <p>Fiyat: ${p.price}π</p>
      <button onclick="addToCart(${p.id})">Sepete Ekle</button>
    </div>
  `).join('');
  document.getElementById('products').innerHTML = html;
}

loadProducts();
</script>
```

### Sepetten Ödeme
```javascript
// Alıcı checkout sayfasında
const cart = await viewCart();
console.log('Toplam:', cart.total);

// Ödeme yap
const success = await createOrder('Adres Bilgisi', 'pi');
if (success) {
  console.log('Siparişler:', success);
}
```

---

## Güvenlik Özellikleri

✓ **Password Hashing** - bcrypt ile şifrelenmiş
✓ **SQL Injection Koruması** - Prepared statements kullanıldı
✓ **XSS Koruması** - htmlspecialchars() ile input sanitized
✓ **CORS Headers** - Cross-origin istekler kontrol edildi
✓ **Session Management** - PHP session ile user tracking

---

## Veritabanı Şeması

```sql
users              - Kullanıcılar (buyer, seller, admin)
products           - Ürünler (satıcı tarafından eklendikçe)
orders             - Siparişler
order_items        - Sipariş detayları
cart               - Aktif sepetler
favorites          - Favori ürünler
messages           - Kullanıcı mesajları
reviews            - Ürün yorumları
disputes           - Satıcı-alıcı anlaşmazlıkları
returns            - İade talepleri
promo_codes        - İndirim kodları
audit_log          - Admin işlem logları
```

---

## Test Senaryosu

1. **Alıcı Kayıt ve Giriş**
   ```javascript
   await registerUser('ali', 'ali@example.com', '123456', 'buyer');
   await loginUser('ali@example.com', '123456');
   ```

2. **Ürün Listesi Görüntüleme**
   ```javascript
   const products = await getProducts();
   console.log(products);
   ```

3. **Sepete Ürün Ekleme**
   ```javascript
   await addToCart(1, 2); // Ürün ID 1, Miktar 2
   const cart = await viewCart();
   console.log('Toplam:', cart.total);
   ```

4. **Sipariş Oluşturma**
   ```javascript
   await createOrder('İstanbul, Kadıköy, Moda Cad. No:5', 'pi');
   const orders = await getMyOrders();
   console.log(orders);
   ```

---

## Sıradaki Adımlar

1. ✓ Veritabanı schema'sı oluşturuldu
2. ✓ PHP API endpoints yazıldı
3. ✓ Frontend JavaScript helper oluşturuldu
4. **Sonraki**: cPanel'de kurup test etmek
5. **Sonraki**: Pi Network ödeme entegrasyonu
6. **Sonraki**: Real-time bildirimler (Socket.io)
7. **Sonraki**: Kargo entegrasyonu

---

## Sorun Giderme

### "CORS hatası alıyorum"
- config.php'de CORS headers zaten ekli
- Tarayıcı konsolunda detaylı hatayı kontrol edin

### "500 hatası"
- cPanel Error Logs'u kontrol edin
- config.php credentials'ı kontrol edin

### "Veritabanı bağlantısı başarısız"
- cPanel'de database user permissions kontrol edin
- Hostname genelde 'localhost'

---

## İletişim ve Destek

cPanel'de hata oluşursa:
- Error Logs: cPanel → Logs → Error Log
- Database: cPanel → phpMyAdmin
- FTP: cPanel → File Manager
