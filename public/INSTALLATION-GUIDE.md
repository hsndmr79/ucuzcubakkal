# Ucuzcu Bakkal - cPanel Kurulum Rehberi

## Adım 1: Veritabanı Oluşturma (cPanel)

1. cPanel'de **MySQL Databases** bölümüne gidin
2. **Create New Database** seçeneğini tıklayın
3. Veritabanı adını girin: `ucuzcu_bakkal` (veya istediğiniz ad)
4. **Create Database** tıklayın

## Adım 2: Veritabanı Kullanıcısı Oluşturma

1. **MySQL Users** bölümüne gidin
2. **Create New User** tıklayın
3. Username: `ucuzcu_user`
4. Password: Güvenli bir şifre oluşturun (örn: `Abc123!@#XYZ`)
5. **Create User** tıklayın

## Adım 3: İzin Verme

1. **Add User to Database** kısmında:
   - Oluşturduğunuz user'ı seçin
   - Oluşturduğunuz database'i seçin
2. **All Privileges** seçin
3. **Make Changes** tıklayın

## Adım 4: SQL Script Çalıştırma

1. cPanel'de **phpMyAdmin** açın
2. Oluşturduğunuz database'i seçin
3. **Import** sekmesine tıklayın
4. `01-database-setup.sql` dosyasını seçin
5. **Import** tıklayın (Tabloları otomatik oluşturacak)

## Adım 5: config.php Dosyasını Güncelleme

`/public/api/config.php` dosyasını açıp şunları güncelleyin:

```php
define('DB_USER', 'ucuzcu_user');      // 2. Adımda oluşturduğunuz username
define('DB_PASS', 'Abc123!@#XYZ');    // 2. Adımda oluşturduğunuz password
define('DB_NAME', 'ucuzcu_bakkal');   // 1. Adımda oluşturduğunuz database adı
```

## Adım 6: Dosyaları Upload Etme

1. cPanel'de **File Manager** açın
2. `public_html` klasörüne girin
3. Şu dosyaları upload edin:
   - `/public/api/config.php`
   - `/public/api/users.php`
   - `/public/api/products.php`
   - `/public/api/orders.php`
   - `/public/api/cart.php`
   - Tüm HTML dosyaları (index.html, customer-dashboard.html, seller-dashboard.html vb.)

## Adım 7: İzinleri Düzenleme

1. File Manager'da `/public/api` klasörüne sağ tıklayın
2. **Permissions** seçin
3. İzinleri `755` olarak ayarlayın

## Adım 8: API Test Etme

Tarayıcıda şu URL'leri test edin:

```
https://ucuzcubakkal.com/api/users.php?action=login
```

JSON formatında yanıt alırsanız, API çalışıyor demektir.

## Adım 9: Frontend'i API'ye Bağlama

HTML dosyalarında API çağrılarını yapın:

```javascript
// Örnek: Ürün listesi getir
fetch('https://ucuzcubakkal.com/api/products.php?action=list')
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## Önemli Noktalar

- **Güvenlik**: cPanel'de HTTPS etkinleştirilmeli
- **Backups**: Düzenli olarak veritabanı yedeklemesi yapın
- **Error Logs**: cPanel'de hataları kontrol edin (Error logs)
- **Performance**: Trafik çoksa CDN kullanın

---

## Sorun Giderme

**"Veritabanı bağlantısı başarısız"**
- config.php'de doğru credentials kullandığınızı kontrol edin
- cPanel'de database user permissions kontrol edin

**"API 500 hatası veriyor"**
- cPanel Error Logs'u kontrol edin
- config.php dosyasının doğru klasörde olduğunu kontrol edin

**"CORS hatası alıyorum"**
- config.php'de CORS headers ekli (Access-Control-Allow-Origin)
- Tarayıcı konsolunda hatayı kontrol edin

---

Herhangi bir sorun yaşarsanız, cPanel'in error logs'unda veya tarayıcının Network sekmesinde detayları göreceksiniz.
