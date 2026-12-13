<?php
// api/users.php - Kullanıcı İşlemleri

require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';

// 1. KAYIT (Register)
if ($action === 'register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = get_json_input();
    
    $username = sanitize_input($input['username'] ?? '');
    $email = sanitize_input($input['email'] ?? '');
    $password = $input['password'] ?? '';
    $user_type = sanitize_input($input['user_type'] ?? 'buyer'); // buyer, seller, admin
    
    // Validasyon
    if (empty($username) || empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Tüm alanlar gerekli']);
        exit;
    }
    
    if (strlen($password) < 6) {
        echo json_encode(['success' => false, 'message' => 'Şifre en az 6 karakter olmalı']);
        exit;
    }
    
    // Email formatı kontrol
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Geçersiz email formatı']);
        exit;
    }
    
    // Kullanıcı zaten var mı kontrol et
    $check_stmt = $conn->prepare("SELECT id FROM users WHERE email = ? OR username = ?");
    $check_stmt->bind_param("ss", $email, $username);
    $check_stmt->execute();
    
    if ($check_stmt->get_result()->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'Bu email veya kullanıcı adı zaten kayıtlı']);
        exit;
    }
    
    // Şifreyi hash'le
    $password_hash = password_hash($password, PASSWORD_BCRYPT);
    
    // Veritabanına kaydet
    $insert_stmt = $conn->prepare("INSERT INTO users (username, email, password_hash, user_type) VALUES (?, ?, ?, ?)");
    $insert_stmt->bind_param("ssss", $username, $email, $password_hash, $user_type);
    
    if ($insert_stmt->execute()) {
        $user_id = $conn->insert_id;
        echo json_encode([
            'success' => true,
            'message' => 'Kayıt başarılı',
            'user_id' => $user_id,
            'username' => $username
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Kayıt sırasında hata oluştu']);
    }
    exit;
}

// 2. GİRİŞ (Login)
if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = get_json_input();
    
    $email = sanitize_input($input['email'] ?? '');
    $password = $input['password'] ?? '';
    
    if (empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Email ve şifre gerekli']);
        exit;
    }
    
    // Kullanıcıyı bul
    $stmt = $conn->prepare("SELECT id, username, password_hash, user_type FROM users WHERE email = ? AND is_active = TRUE");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Kullanıcı bulunamadı']);
        exit;
    }
    
    $user = $result->fetch_assoc();
    
    // Şifre kontrol et
    if (!password_verify($password, $user['password_hash'])) {
        echo json_encode(['success' => false, 'message' => 'Şifre yanlış']);
        exit;
    }
    
    // Session başlat
    session_start();
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['user_type'] = $user['user_type'];
    
    echo json_encode([
        'success' => true,
        'message' => 'Giriş başarılı',
        'user_id' => $user['id'],
        'username' => $user['username'],
        'user_type' => $user['user_type']
    ]);
    exit;
}

// 3. PROFIL GÖRÜNTÜLE (Get Profile)
if ($action === 'get_profile' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $user_id = sanitize_input($_GET['user_id'] ?? '');
    
    if (empty($user_id)) {
        echo json_encode(['success' => false, 'message' => 'Kullanıcı ID gerekli']);
        exit;
    }
    
    $stmt = $conn->prepare("SELECT id, username, email, user_type, pi_wallet, phone, address, profile_image, created_at FROM users WHERE id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Kullanıcı bulunamadı']);
        exit;
    }
    
    $user = $result->fetch_assoc();
    echo json_encode(['success' => true, 'user' => $user]);
    exit;
}

// 4. PROFIL GÜNCELLE (Update Profile)
if ($action === 'update_profile' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $input = get_json_input();
    $user_id = $_SESSION['user_id'];
    $phone = sanitize_input($input['phone'] ?? '');
    $address = sanitize_input($input['address'] ?? '');
    $pi_wallet = sanitize_input($input['pi_wallet'] ?? '');
    
    $update_stmt = $conn->prepare("UPDATE users SET phone = ?, address = ?, pi_wallet = ? WHERE id = ?");
    $update_stmt->bind_param("sssi", $phone, $address, $pi_wallet, $user_id);
    
    if ($update_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Profil güncellendi']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Güncelleme başarısız']);
    }
    exit;
}

// 5. ÇIKIŞ (Logout)
if ($action === 'logout') {
    session_start();
    session_destroy();
    echo json_encode(['success' => true, 'message' => 'Çıkış başarılı']);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Bilinmeyen işlem']);
?>
