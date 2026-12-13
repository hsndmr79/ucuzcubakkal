// Veritabanı şeması ve başlangıç verisi (demo).
// Bu dosya hem sunucu tarafında (lib/db.ts) hem kurulum betiğinde (scripts/db-kur.mjs) kullanılır.
import { scryptSync, randomBytes, timingSafeEqual } from "crypto";

export { timingSafeEqual };

export const SCHEMA_SQL: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    name TEXT NOT NULL,
    pi_username TEXT UNIQUE,
    role TEXT NOT NULL DEFAULT 'buyer',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id INTEGER NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    price REAL NOT NULL,
    cost REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    category TEXT DEFAULT '',
    subcategory TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft',
    image TEXT DEFAULT '',
    seo_title TEXT DEFAULT '',
    seo_desc TEXT DEFAULT '',
    slug TEXT DEFAULT '',
    tags TEXT DEFAULT '[]',
    sold INTEGER NOT NULL DEFAULT 0,
    rating REAL NOT NULL DEFAULT 0,
    views INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY,
    seller_id INTEGER NOT NULL REFERENCES users(id),
    customer_name TEXT NOT NULL DEFAULT '',
    total REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    tracking_no TEXT DEFAULT '',
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    name TEXT NOT NULL,
    price REAL NOT NULL,
    qty INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    product_id INTEGER REFERENCES products(id),
    seller_id INTEGER REFERENCES users(id),
    user_name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    reply TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS favorites (
    user_id INTEGER NOT NULL REFERENCES users(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    PRIMARY KEY (user_id, product_id)
  )`,
  `CREATE TABLE IF NOT EXISTS returns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_name TEXT NOT NULL,
    customer_name TEXT NOT NULL DEFAULT '',
    amount REAL NOT NULL DEFAULT 0,
    reason TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'bekliyor',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT 'broadcast',
    target TEXT NOT NULL DEFAULT 'all',
    channel TEXT NOT NULL DEFAULT 'push',
    status TEXT NOT NULL DEFAULT 'gonderildi',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS product_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    product_name TEXT NOT NULL,
    reporter_name TEXT NOT NULL DEFAULT '',
    reason TEXT NOT NULL DEFAULT '',
    detail TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'bekliyor',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS seller_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id INTEGER NOT NULL REFERENCES users(id),
    order_id INTEGER,
    amount REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'bekliyor',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    paid_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS search_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    query TEXT NOT NULL,
    result_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS emails_outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    to_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'bekliyor',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    sent_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS admin_permissions (
    user_id INTEGER PRIMARY KEY REFERENCES users(id),
    perms TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

type DbLike = {
  prepare: (sql: string) => {
    run: (...params: any[]) => unknown;
    get: (...params: any[]) => any;
  };
};

const IMG = {
  kilim: "https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=800&q=80",
  vazo: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80",
  canta: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
  cerceve: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80&crop=top",
};

export function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString("hex");
}

export function seedDb(db: DbLike): void {
  const count = db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  if (count.n > 0) return;

  const insUser = db.prepare(
    "INSERT INTO users (email, password_hash, password_salt, name, pi_username, role) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const mkUser = (email: string, password: string, name: string, pi: string, role: string) => {
    const salt = randomBytes(16).toString("hex");
    const res: any = insUser.run(email, hashPassword(password, salt), salt, name, pi, role);
    return Number(res.lastInsertRowid);
  };

  const sellerId = mkUser("seyirevihasan@gmail.com", "12345678", "hsndmr16", "hsndmr16", "artisan");
  const buyerId = mkUser("ayse@ucuzcubakkal.demo", "12345678", "Ayşe Y.", "aysepi", "buyer");
  void buyerId;

  const insProduct = db.prepare(
    `INSERT INTO products
     (id, seller_id, name, description, price, cost, stock, category, subcategory, status, image, seo_title, seo_desc, slug, tags, sold, rating, views)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const urunler: any[] = [
    [1, sellerId, "El Dokuma Kilim Yastık", "Geleneksel motiflerle elde dokunmuş, organik pamuk ve yün kilim yastık.", 125, 70, 8, "ev-dekorasyonu", "Tekstil", "active", IMG.kilim, "El Dokuma Kilim Yastık satın al | Ev & Yaşam — Ucuzcubakkal", "Anadolu motifli, el dokuma kilim yastık. Yumuşak dokusu ve doğal boyalarıyla evinize sıcak bir dokunuş katar.", "el-dokuma-kilim-yastik", JSON.stringify(["el dokuma", "kilim", "yastık", "ev dekorasyonu"]), 45, 4.9, 312],
    [2, sellerId, "Seramik Vazo", "Çanakkale kiliyle şekillendirilmiş, elde sırlanmış seramik vazo.", 89, 45, 3, "ev-dekorasyonu", "Dekorasyon", "active", IMG.vazo, "Seramik Vazo satın al | Ev & Yaşam — Ucuzcubakkal", "El yapımı seramik vazo; her biri tek tek şekillendirilir ve sırlanır. Çiçeklerinize zarif bir yuva olur.", "seramik-vazo", JSON.stringify(["seramik", "vazo", "el yapımı", "dekorasyon"]), 23, 4.7, 187],
    [3, sellerId, "El Örgüsü Çanta", "El emeği ile örülmüş, günlük kullanıma uygun omuz çantası.", 160, 95, 12, "giyim-aksesuar", "Çanta", "active", IMG.canta, "El Örgüsü Çanta satın al | Giyim & Moda — Ucuzcubakkal", "El örgüsü omuz çantası; dayanıklı iplik ve zarif dokusuyla günlük stilinize eşlik eder.", "el-orgusu-canta", JSON.stringify(["el örgüsü", "çanta", "omuz çantası"]), 17, 4.8, 243],
    [4, sellerId, "Ahşap Oyma Çerçeve", "Ceviz ağacından el oyması ile üretilmiş dekoratif çerçeve.", 75, 40, 2, "ev-dekorasyonu", "Dekorasyon", "draft", IMG.cerceve, "Ahşap Oyma Çerçeve satın al | Ev & Yaşam — Ucuzcubakkal", "Ceviz ağacından el oyması dekoratif çerçeve; duvarlarınıza doğal bir karakter katar.", "ahsap-oyma-cerceve", JSON.stringify(["ahşap", "oyma", "çerçeve", "dekorasyon"]), 9, 4.6, 54],
  ];
  for (const u of urunler) insProduct.run(...u);

  const insOrder = db.prepare(
    "INSERT INTO orders (id, seller_id, customer_name, total, status, tracking_no, note) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  insOrder.run(1001, sellerId, "Mehmet K.", 250, "pending", "", "Sarı tonlarda tercih ederim, hediye paketleme lütfen.");
  insOrder.run(1002, sellerId, "Ayşe Y.", 89, "shipped", "1Z999AA10123456784", "");
  insOrder.run(1003, sellerId, "Zeynep A.", 160, "delivered", "", "");

  const insItem = db.prepare(
    "INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)"
  );
  insItem.run(1001, 1, "El Dokuma Kilim Yastık", 125, 2);
  insItem.run(1002, 2, "Seramik Vazo", 89, 1);
  insItem.run(1003, 3, "El Örgüsü Çanta", 160, 1);

  const insReview = db.prepare(
    "INSERT INTO reviews (id, product_id, seller_id, user_name, rating, comment, reply) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  insReview.run("r1", 1, sellerId, "Mehmet K.", 5, "Harika kalite! Çok hızlı geldi ve tam istediğim gibi. Kesinlikle tekrar alırım.", "Teşekkür ederiz Mehmet Bey, yine bekleriz!");
  insReview.run("r2", 1, sellerId, "Zeynep A.", 5, "El işçiliği gerçekten muhteşem. Satıcı da çok yardımsever, teşekkürler.", "");
  insReview.run("r3", 1, sellerId, "Fatma Y.", 4, "Çok güzel bir ürün, beklentilerimi karşıladı. Tavsiye ederim.", "");
  insReview.run("r4", 2, sellerId, "Ali B.", 5, "Görüntüsü muhteşem, çok kaliteli.", "Güzel günlerde kullanın Ali Bey!");
  insReview.run("r5", 2, sellerId, "Deniz K.", 3, "Kargo biraz geç geldi, vazo hafif çizik geldi.", "");
}
