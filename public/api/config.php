<?php
// config.php - Veritabanı Bağlantısı

// cPanel'de phpMyAdmin'den veritabanı bilgilerini alın
define('DB_HOST', 'localhost');           // cPanel'de genelde localhost
define('DB_USER', 'ucuzcu_user');         // cPanel'de oluşturulan kullanıcı
define('DB_PASS', 'güvenli_şifre');       // cPanel'de oluşturulan şifre
define('DB_NAME', 'ucuzcu_db');           // cPanel'de oluşturulan veritabanı

// Bağlantı oluştur
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Karakter seti UTF-8 olarak ayarla
$conn->set_charset("utf8");

// Bağlantı kontrol et
if ($conn->connect_error) {
    die(json_encode(['success' => false, 'message' => 'Veritabanı bağlantısı başarısız: ' . $conn->connect_error]));
}

// API response headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// OPTIONS isteğine cevap ver (CORS için)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Güvenlik: XSS koruması
function sanitize_input($data) {
    return htmlspecialchars(stripslashes(trim($data)), ENT_QUOTES, 'UTF-8');
}

// JSON input al
function get_json_input() {
    return json_decode(file_get_contents('php://input'), true);
}
?>
