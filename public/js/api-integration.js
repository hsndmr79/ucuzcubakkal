// api-integration.js - Frontend API Entegrasyonu Örneği

const API_BASE_URL = 'https://ucuzcubakkal.com/api'; // cPanel'de değiştireceksiniz

// 1. KAYIT
async function registerUser(username, email, password, userType = 'buyer') {
  try {
    const response = await fetch(`${API_BASE_URL}/users.php?action=register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username,
        email,
        password,
        user_type: userType
      })
    });
    const data = await response.json();
    if (data.success) {
      localStorage.setItem('user_id', data.user_id);
      localStorage.setItem('username', data.username);
      alert('Kayıt başarılı! Hoş geldiniz.');
      window.location.href = '/customer-dashboard.html';
    } else {
      alert('Hata: ' + data.message);
    }
  } catch (error) {
    console.error('[v0] Kayıt hatası:', error);
    alert('Kayıt sırasında hata oluştu');
  }
}

// 2. GİRİŞ
async function loginUser(email, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/users.php?action=login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (data.success) {
      localStorage.setItem('user_id', data.user_id);
      localStorage.setItem('username', data.username);
      localStorage.setItem('user_type', data.user_type);
      alert('Giriş başarılı!');
      window.location.href = '/customer-dashboard.html';
    } else {
      alert('Hata: ' + data.message);
    }
  } catch (error) {
    console.error('[v0] Giriş hatası:', error);
    alert('Giriş sırasında hata oluştu');
  }
}

// 3. ÜRÜN LİSTESİNİ GETIR
async function getProducts(category = '', search = '') {
  try {
    let url = `${API_BASE_URL}/products.php?action=list`;
    if (category) url += `&category=${category}`;
    if (search) url += `&search=${search}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.success) {
      console.log('[v0] Ürünler yüklendi:', data.products);
      return data.products;
    } else {
      console.error('[v0] Ürün yükleme hatası:', data.message);
      return [];
    }
  } catch (error) {
    console.error('[v0] Ürün getirme hatası:', error);
    return [];
  }
}

// 4. ÜRÜN DETAYINI GETIR
async function getProductDetail(productId) {
  try {
    const response = await fetch(`${API_BASE_URL}/products.php?action=detail&product_id=${productId}`);
    const data = await response.json();
    
    if (data.success) {
      console.log('[v0] Ürün detayı yüklendi:', data.product);
      return data.product;
    } else {
      alert('Ürün bulunamadı');
      return null;
    }
  } catch (error) {
    console.error('[v0] Ürün detayı getirme hatası:', error);
    return null;
  }
}

// 5. SEPETE EKLE
async function addToCart(productId, quantity = 1) {
  try {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      alert('Lütfen önce giriş yapın');
      return false;
    }
    
    const response = await fetch(`${API_BASE_URL}/cart.php?action=add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        product_id: productId,
        quantity: quantity
      })
    });
    const data = await response.json();
    
    if (data.success) {
      console.log('[v0] Sepete eklendi:', data.message);
      alert('Ürün sepete eklendi!');
      return true;
    } else {
      alert('Hata: ' + data.message);
      return false;
    }
  } catch (error) {
    console.error('[v0] Sepete ekleme hatası:', error);
    alert('Sepete ekleme sırasında hata oluştu');
    return false;
  }
}

// 6. SEPETİ GÖRÜNTÜLE
async function viewCart() {
  try {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      alert('Lütfen önce giriş yapın');
      return [];
    }
    
    const response = await fetch(`${API_BASE_URL}/cart.php?action=view`);
    const data = await response.json();
    
    if (data.success) {
      console.log('[v0] Sepet yüklendi:', data);
      return data;
    } else {
      alert('Sepet yüklenemedi');
      return { items: [], total: 0 };
    }
  } catch (error) {
    console.error('[v0] Sepet getirme hatası:', error);
    return { items: [], total: 0 };
  }
}

// 7. SİPARİŞ OLUŞTUR
async function createOrder(shippingAddress, paymentMethod) {
  try {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      alert('Lütfen önce giriş yapın');
      return false;
    }
    
    const response = await fetch(`${API_BASE_URL}/orders.php?action=create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        shipping_address: shippingAddress,
        payment_method: paymentMethod
      })
    });
    const data = await response.json();
    
    if (data.success) {
      console.log('[v0] Siparişler oluşturuldu:', data);
      alert('Siparişiniz başarıyla oluşturuldu!');
      return data.order_ids;
    } else {
      alert('Hata: ' + data.message);
      return false;
    }
  } catch (error) {
    console.error('[v0] Sipariş oluşturma hatası:', error);
    alert('Sipariş oluşturma sırasında hata oluştu');
    return false;
  }
}

// 8. SİPARİŞLERİMİ GÖRÜNTÜLE
async function getMyOrders() {
  try {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      alert('Lütfen önce giriş yapın');
      return [];
    }
    
    const response = await fetch(`${API_BASE_URL}/orders.php?action=my_orders`);
    const data = await response.json();
    
    if (data.success) {
      console.log('[v0] Siparişlerim yüklendi:', data.orders);
      return data.orders;
    } else {
      console.error('[v0] Sipariş yükleme hatası:', data.message);
      return [];
    }
  } catch (error) {
    console.error('[v0] Siparişlerim getirme hatası:', error);
    return [];
  }
}

// 9. PROFIL GÜNCELLE
async function updateProfile(phone, address, piWallet) {
  try {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      alert('Lütfen önce giriş yapın');
      return false;
    }
    
    const response = await fetch(`${API_BASE_URL}/users.php?action=update_profile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone,
        address,
        pi_wallet: piWallet
      })
    });
    const data = await response.json();
    
    if (data.success) {
      alert('Profil güncellendi!');
      return true;
    } else {
      alert('Hata: ' + data.message);
      return false;
    }
  } catch (error) {
    console.error('[v0] Profil güncelleme hatası:', error);
    alert('Profil güncelleme sırasında hata oluştu');
    return false;
  }
}

// 10. ÇIKIŞ
function logout() {
  localStorage.removeItem('user_id');
  localStorage.removeItem('username');
  localStorage.removeItem('user_type');
  alert('Çıkış yapıldı');
  window.location.href = '/index.html';
}

// Helper: Kullanıcı giriş yapıp yapmadığını kontrol et
function isLoggedIn() {
  return localStorage.getItem('user_id') !== null;
}

// Helper: Giriş yapan kullanıcı bilgisini al
function getCurrentUser() {
  return {
    id: localStorage.getItem('user_id'),
    username: localStorage.getItem('username'),
    userType: localStorage.getItem('user_type')
  };
}
