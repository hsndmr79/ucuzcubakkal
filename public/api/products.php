<?php
// api/products.php - Ürün İşlemleri

require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';

// 1. ÜRÜN LİSTESİ (Get All Products)
if ($action === 'list' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $category = sanitize_input($_GET['category'] ?? '');
    $search = sanitize_input($_GET['search'] ?? '');
    $sort = sanitize_input($_GET['sort'] ?? 'created_at');
    $limit = intval($_GET['limit'] ?? 20);
    
    $query = "SELECT * FROM products WHERE status = 'approved'";
    $params = [];
    
    if (!empty($category)) {
        $query .= " AND category = ?";
        $params[] = $category;
    }
    
    if (!empty($search)) {
        $query .= " AND (product_name LIKE ? OR description LIKE ?)";
        $search_term = "%$search%";
        $params[] = $search_term;
        $params[] = $search_term;
    }
    
    $query .= " ORDER BY $sort DESC LIMIT ?";
    $params[] = $limit;
    
    $stmt = $conn->prepare($query);
    
    if (!empty($params)) {
        $types = str_repeat('s', count($params) - 1) . 'i';
        $stmt->bind_param($types, ...$params);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    $products = $result->fetch_all(MYSQLI_ASSOC);
    
    echo json_encode(['success' => true, 'products' => $products]);
    exit;
}

// 2. ÜRÜN DETAY (Get Product Detail)
if ($action === 'detail' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $product_id = intval($_GET['product_id'] ?? 0);
    
    if ($product_id === 0) {
        echo json_encode(['success' => false, 'message' => 'Ürün ID gerekli']);
        exit;
    }
    
    $stmt = $conn->prepare("SELECT * FROM products WHERE id = ? AND status = 'approved'");
    $stmt->bind_param("i", $product_id);
    $stmt->execute();
    $product = $stmt->get_result()->fetch_assoc();
    
    if (!$product) {
        echo json_encode(['success' => false, 'message' => 'Ürün bulunamadı']);
        exit;
    }
    
    // Yorumları getir
    $review_stmt = $conn->prepare("SELECT u.username, r.rating, r.review_text, r.created_at FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.product_id = ? ORDER BY r.created_at DESC");
    $review_stmt->bind_param("i", $product_id);
    $review_stmt->execute();
    $reviews = $review_stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    
    $product['reviews'] = $reviews;
    
    echo json_encode(['success' => true, 'product' => $product]);
    exit;
}

// 3. ÜRÜN EKLE (Create Product - Satıcı için)
if ($action === 'create' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    
    if (empty($_SESSION['user_id']) || $_SESSION['user_type'] !== 'seller') {
        echo json_encode(['success' => false, 'message' => 'Satıcı olarak giriş yapmanız gerekli']);
        exit;
    }
    
    $input = get_json_input();
    $seller_id = $_SESSION['user_id'];
    $product_name = sanitize_input($input['product_name'] ?? '');
    $description = sanitize_input($input['description'] ?? '');
    $category = sanitize_input($input['category'] ?? '');
    $price = floatval($input['price'] ?? 0);
    $stock = intval($input['stock'] ?? 0);
    $image_url = sanitize_input($input['image_url'] ?? '');
    
    if (empty($product_name) || $price <= 0) {
        echo json_encode(['success' => false, 'message' => 'Ürün adı ve fiyat gerekli']);
        exit;
    }
    
    $stmt = $conn->prepare("INSERT INTO products (seller_id, product_name, description, category, price, stock, image_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')");
    $stmt->bind_param("isssidi", $seller_id, $product_name, $description, $category, $price, $stock, $image_url);
    
    if ($stmt->execute()) {
        $product_id = $conn->insert_id;
        echo json_encode(['success' => true, 'message' => 'Ürün eklendi (Onay bekleniyor)', 'product_id' => $product_id]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Ürün eklenemedi']);
    }
    exit;
}

// 4. ÜRÜN GÜNCELLE (Update Product - Satıcı için)
if ($action === 'update' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();
    
    if (empty($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Oturum açmanız gerekli']);
        exit;
    }
    
    $input = get_json_input();
    $product_id = intval($input['product_id'] ?? 0);
    $price = floatval($input['price'] ?? 0);
    $stock = intval($input['stock'] ?? 0);
    $seller_id = $_SESSION['user_id'];
    
    // Satıcı kendi ürününü mi güncelliyor kontrol et
    $check_stmt = $conn->prepare("SELECT seller_id FROM products WHERE id = ?");
    $check_stmt->bind_param("i", $product_id);
    $check_stmt->execute();
    $product = $check_stmt->get_result()->fetch_assoc();
    
    if ($product['seller_id'] != $seller_id) {
        echo json_encode(['success' => false, 'message' => 'Başka satıcının ürününü güncelleyemezsiniz']);
        exit;
    }
    
    $update_stmt = $conn->prepare("UPDATE products SET price = ?, stock = ? WHERE id = ?");
    $update_stmt->bind_param("dii", $price, $stock, $product_id);
    
    if ($update_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Ürün güncellendi']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Güncelleme başarısız']);
    }
    exit;
}

echo json_encode(['success' => false, 'message' => 'Bilinmeyen işlem']);
?>
