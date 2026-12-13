<?php
// api/orders.php - Sipariş İşlemleri

require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';

// 1. SEPETTEN SİPARİŞ OLUŞTUR
if ($action === 'create' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $input = get_json_input();
    $buyer_id = $_SESSION['user_id'];
    $shipping_address = sanitize_input($input['shipping_address'] ?? '');
    $payment_method = sanitize_input($input['payment_method'] ?? '');
    
    if (empty($shipping_address) || empty($payment_method)) {
        echo json_encode(['success' => false, 'message' => 'Adres ve ödeme yöntemi gerekli']);
        exit;
    }
    
    // Sepeti getir
    $cart_stmt = $conn->prepare("SELECT product_id, quantity FROM cart WHERE user_id = ?");
    $cart_stmt->bind_param("i", $buyer_id);
    $cart_stmt->execute();
    $cart_items = $cart_stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    
    if (empty($cart_items)) {
        echo json_encode(['success' => false, 'message' => 'Sepet boş']);
        exit;
    }
    
    // Her ürün için sipariş oluştur (satıcı bazında)
    $orders_created = [];
    
    foreach ($cart_items as $item) {
        $product_id = $item['product_id'];
        $quantity = $item['quantity'];
        
        // Ürünü getir
        $product_stmt = $conn->prepare("SELECT seller_id, price, stock FROM products WHERE id = ?");
        $product_stmt->bind_param("i", $product_id);
        $product_stmt->execute();
        $product = $product_stmt->get_result()->fetch_assoc();
        
        if (!$product || $product['stock'] < $quantity) {
            echo json_encode(['success' => false, 'message' => 'Ürün stok yok']);
            exit;
        }
        
        $seller_id = $product['seller_id'];
        $total_price = $product['price'] * $quantity;
        
        // Sipariş oluştur
        $order_stmt = $conn->prepare("INSERT INTO orders (buyer_id, seller_id, total_price, payment_method, shipping_address) VALUES (?, ?, ?, ?, ?)");
        $order_stmt->bind_param("iidss", $buyer_id, $seller_id, $total_price, $payment_method, $shipping_address);
        $order_stmt->execute();
        $order_id = $conn->insert_id;
        
        // Sipariş detayı ekle
        $item_stmt = $conn->prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
        $price = $product['price'];
        $item_stmt->bind_param("iiii", $order_id, $product_id, $quantity, $price);
        $item_stmt->execute();
        
        // Stok azalt
        $new_stock = $product['stock'] - $quantity;
        $stock_stmt = $conn->prepare("UPDATE products SET stock = ? WHERE id = ?");
        $stock_stmt->bind_param("ii", $new_stock, $product_id);
        $stock_stmt->execute();
        
        $orders_created[] = $order_id;
    }
    
    // Sepeti temizle
    $clear_cart = $conn->prepare("DELETE FROM cart WHERE user_id = ?");
    $clear_cart->bind_param("i", $buyer_id);
    $clear_cart->execute();
    
    echo json_encode([
        'success' => true,
        'message' => 'Sipariş(ler) oluşturuldu',
        'order_ids' => $orders_created
    ]);
    exit;
}

// 2. SİPARİŞLERİMİ GÖRÜNTÜLE
if ($action === 'my_orders' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $user_id = $_SESSION['user_id'];
    $user_type = $_SESSION['user_type'];
    
    if ($user_type === 'buyer') {
        // Alıcı kendi siparişlerini gör
        $stmt = $conn->prepare("SELECT o.*, u.username as seller_name FROM orders o JOIN users u ON o.seller_id = u.id WHERE o.buyer_id = ? ORDER BY o.created_at DESC");
        $stmt->bind_param("i", $user_id);
    } else if ($user_type === 'seller') {
        // Satıcı gelen siparişleri gör
        $stmt = $conn->prepare("SELECT o.*, u.username as buyer_name FROM orders o JOIN users u ON o.buyer_id = u.id WHERE o.seller_id = ? ORDER BY o.created_at DESC");
        $stmt->bind_param("i", $user_id);
    }
    
    $stmt->execute();
    $orders = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    
    echo json_encode(['success' => true, 'orders' => $orders]);
    exit;
}

// 3. SİPARİŞ DURUMU GÜNCELLE (Admin/Satıcı için)
if ($action === 'update_status' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $input = get_json_input();
    $order_id = intval($input['order_id'] ?? 0);
    $status = sanitize_input($input['status'] ?? '');
    
    $allowed_statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!in_array($status, $allowed_statuses)) {
        echo json_encode(['success' => false, 'message' => 'Geçersiz durum']);
        exit;
    }
    
    $update_stmt = $conn->prepare("UPDATE orders SET status = ? WHERE id = ?");
    $update_stmt->bind_param("si", $status, $order_id);
    
    if ($update_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Sipariş durumu güncellendi']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Güncelleme başarısız']);
    }
    exit;
}

echo json_encode(['success' => false, 'message' => 'Bilinmeyen işlem']);
?>
