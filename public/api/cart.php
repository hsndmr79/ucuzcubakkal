<?php
// api/cart.php - Sepet İşlemleri

require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';

// 1. SEPETE ÜRÜN EKLE
if ($action === 'add' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $input = get_json_input();
    $user_id = $_SESSION['user_id'];
    $product_id = intval($input['product_id'] ?? 0);
    $quantity = intval($input['quantity'] ?? 1);
    
    if ($product_id === 0 || $quantity < 1) {
        echo json_encode(['success' => false, 'message' => 'Geçersiz ürün ID veya miktar']);
        exit;
    }
    
    // Ürün var mı kontrol et
    $check_stmt = $conn->prepare("SELECT stock FROM products WHERE id = ? AND status = 'approved'");
    $check_stmt->bind_param("i", $product_id);
    $check_stmt->execute();
    $product = $check_stmt->get_result()->fetch_assoc();
    
    if (!$product || $product['stock'] < $quantity) {
        echo json_encode(['success' => false, 'message' => 'Ürün stok yok']);
        exit;
    }
    
    // Sepete ekle veya güncelle
    $insert_stmt = $conn->prepare("INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE quantity = quantity + ?");
    $insert_stmt->bind_param("iiii", $user_id, $product_id, $quantity, $quantity);
    
    if ($insert_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Ürün sepete eklendi']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Sepete ekleme başarısız']);
    }
    exit;
}

// 2. SEPETİ GÖRÜNTÜLE
if ($action === 'view' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $user_id = $_SESSION['user_id'];
    
    $stmt = $conn->prepare("SELECT c.id, c.product_id, c.quantity, p.product_name, p.price, p.image_url FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $cart_items = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    
    // Toplam fiyatı hesapla
    $total = 0;
    foreach ($cart_items as $item) {
        $total += $item['price'] * $item['quantity'];
    }
    
    echo json_encode([
        'success' => true,
        'items' => $cart_items,
        'total' => $total
    ]);
    exit;
}

// 3. SEPETTEN ÜRÜN ÇIKAR
if ($action === 'remove' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $input = get_json_input();
    $user_id = $_SESSION['user_id'];
    $cart_item_id = intval($input['cart_item_id'] ?? 0);
    
    $delete_stmt = $conn->prepare("DELETE FROM cart WHERE id = ? AND user_id = ?");
    $delete_stmt->bind_param("ii", $cart_item_id, $user_id);
    
    if ($delete_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Ürün sepetten çıkarıldı']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Çıkarma başarısız']);
    }
    exit;
}

// 4. SEPETİ TEMIZLE
if ($action === 'clear' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $user_id = $_SESSION['user_id'];
    
    $clear_stmt = $conn->prepare("DELETE FROM cart WHERE user_id = ?");
    $clear_stmt->bind_param("i", $user_id);
    
    if ($clear_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Sepet temizlendi']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Temizleme başarısız']);
    }
    exit;
}

echo json_encode(['success' => false, 'message' => 'Bilinmeyen işlem']);
?>
