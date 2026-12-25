import { neon } from "@neondatabase/serverless";
import { randomBytes, timingSafeEqual } from "crypto";
import { SCHEMA_SQL, seedDb, hashPassword, TOHUM_EPOSTALARI } from "./db-sql";

// Postgres (Neon) veri katmanı — DATABASE_URL ortam değişkeni (.env.local).
// Sorgu yardımcıları: sorgu() = çok satır, tekil() = tek satır, calistir() = çalıştır.
// Parametreler $1, $2 ... biçiminde bağlanır. Şema + seed ilk sorguda bir kez kurulur.

let _sql: ReturnType<typeof neon> | null = null;

function getSql(): ReturnType<typeof neon> {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL tanımlı değil (.env.local dosyasına Neon bağlantı adresinizi ekleyin)");
    _sql = neon(url);
  }
  return _sql;
}

async function ham(text: string, params: unknown[] = []): Promise<any[]> {
  return (await getSql().query(text, params)) as any[];
}

async function tekHam(text: string, params: unknown[] = []): Promise<any | null> {
  const rows = await ham(text, params);
  return rows[0] ?? null;
}

let hazirPromise: Promise<void> | null = null;

// Eski sürümlerde tohum hesaplar herkese açık repoda yazılı bir şifreyle oluşturuluyordu.
// Bir kez çalışır: bu hesapların şifresini rastgele (bilinmeyen) bir değerle değiştirir ve
// açık oturumlarını kapatır. Girişler artık Pi hesabıyla yapılır.
async function tohumSifreleriniIptalEt(): Promise<void> {
  const ANAHTAR = "guvenlik_tohum_sifre_iptal_v1";
  const yapildi = await tekHam("SELECT value FROM settings WHERE key = $1", [ANAHTAR]);
  if (yapildi) return;
  const hesaplar = await ham("SELECT id FROM users WHERE email = ANY($1)", [TOHUM_EPOSTALARI]);
  for (const h of hesaplar) {
    const salt = randomBytes(16).toString("hex");
    await ham("UPDATE users SET password_hash = $1, password_salt = $2 WHERE id = $3", [
      hashPassword(randomBytes(32).toString("hex"), salt),
      salt,
      h.id,
    ]);
    await ham("DELETE FROM sessions WHERE user_id = $1", [h.id]);
  }
  await ham("INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING", [
    ANAHTAR,
    new Date().toISOString(),
  ]);
}

export async function hazirla(): Promise<void> {
  if (!hazirPromise) {
    hazirPromise = (async () => {
      for (const sqlText of SCHEMA_SQL) await ham(sqlText);
      await seedDb({
        tek: (t, p) => tekHam(t, p),
        calistir: async (t, p) => {
          await ham(t, p);
        },
      });
      await tohumSifreleriniIptalEt();
    })();
    hazirPromise.catch(() => {
      hazirPromise = null;
    });
  }
  return hazirPromise;
}

export async function sorgu<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  await hazirla();
  return (await ham(text, params)) as T[];
}

export async function tekil<T = any>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await sorgu<T>(text, params);
  return rows[0] ?? null;
}

export async function calistir(text: string, params: unknown[] = []): Promise<void> {
  await sorgu(text, params);
}

export type DbUser = {
  id: number;
  email: string;
  name: string;
  pi_username: string | null;
  role: string;
};

export async function kullaniciyiDogrula(email: string, password: string): Promise<DbUser | null> {
  const row: any = await tekil(
    "SELECT id, email, password_hash, password_salt, name, pi_username, role FROM users WHERE email = $1",
    [email.trim().toLowerCase()]
  );
  if (!row) return null;
  const hash = hashPassword(password, row.password_salt);
  const a = Buffer.from(hash);
  const b = Buffer.from(row.password_hash);
  if (a.length !== b.length) return null;
  if (!timingSafeEqual(a, b)) return null;
  return { id: row.id, email: row.email, name: row.name, pi_username: row.pi_username, role: row.role };
}

export async function saticiyiDogrula(email: string, password: string): Promise<(DbUser & { sellerId: number }) | null> {
  const u = await kullaniciyiDogrula(email, password);
  if (!u || (u.role !== "artisan" && u.role !== "admin")) return null;
  return { ...u, sellerId: u.id };
}

// Oturum belirteci: sessions tablosunda saklanır (sunucusuz ortamda kalıcı).
export async function sessionOlustur(userId: number): Promise<string> {
  const token = randomBytes(24).toString("hex");
  const exp = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
  await calistir("INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)", [token, userId, exp]);
  return token;
}

export async function sessionKullanici(token: string): Promise<DbUser | null> {
  const row: any = await tekil(
    `SELECT u.id, u.email, u.name, u.pi_username, u.role, s.expires_at AS expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = $1`,
    [token]
  );
  if (!row) return null;
  if (Date.parse(row.expires_at) < Date.now()) return null;
  return { id: row.id, email: row.email, name: row.name, pi_username: row.pi_username, role: row.role };
}

export async function saticiYetki(
  authorization: string | undefined,
  email?: string,
  password?: string
): Promise<(DbUser & { sellerId: number }) | null> {
  if (authorization?.startsWith("Bearer ")) {
    const u = await sessionKullanici(authorization.slice(7));
    if (u && (u.role === "artisan" || u.role === "admin")) return { ...u, sellerId: u.id };
  }
  if (email && password) return saticiyiDogrula(email, password);
  return null;
}

// Admin yetkisi (demo): ortam değişkenlerindeki admin bilgileri VEYA geçerli oturum (Bearer) tokenı.
export async function adminYetki(authorization?: string, email?: string, password?: string): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL || "seyirevihasan@gmail.com";
  // Şifreler yalnızca ortam değişkenlerinden okunur; koda yazılı varsayılan yoktur.
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const adminUsername = process.env.ADMIN_USERNAME || "";
  const adminUserPassword = process.env.ADMIN_USER_PASSWORD || "";
  if (email && password) {
    const e = email.trim().toLocaleLowerCase("tr-TR");
    if (
      (!!adminPassword && e === adminEmail && password === adminPassword) ||
      (!!adminUsername && !!adminUserPassword && email.trim() === adminUsername && password === adminUserPassword)
    ) {
      return true;
    }
  }
  if (authorization?.startsWith("Bearer ")) {
    const u = await sessionKullanici(authorization.slice(7));
    if (u) {
      // Ana yönetici hesabı (ADMIN_EMAIL) DB rolü artisan olsa da tam yetkilidir
      if (u.email.toLocaleLowerCase("tr-TR") === adminEmail.toLocaleLowerCase("tr-TR")) return true;
      // Satıcı (artisan) rolü tek başına yönetici sayılmaz
      if (["admin", "yonetici", "moderator", "destek"].includes(u.role)) return true;
    }
  }
  return false;
}

// Veritabanı yedeği: tabloların JSON dışa aktarımı db_backups tablosuna saklanır.
// (Gerçek felaket kurtarma için Neon'un otomatik yedekleri / PITR kullanılır.)
const YEDEK_TABLOLARI = [
  "products",
  "orders",
  "order_items",
  "reviews",
  "favorites",
  "returns",
  "notifications",
  "settings",
  "product_reports",
  "seller_payments",
  "search_logs",
  "emails_outbox",
  "admin_permissions",
  "gelen_mesajlar",
  "satici_basvurulari",
];

export async function yedekAl(): Promise<{ dosya: string; boyut: number }> {
  const tablolar: Record<string, unknown> = {};
  // Şifre özetleri yedeğe konmaz
  tablolar.users = await sorgu("SELECT id, email, name, pi_username, role, created_at FROM users ORDER BY id ASC");
  for (const t of YEDEK_TABLOLARI) {
    tablolar[t] = await sorgu(`SELECT * FROM ${t}`);
  }
  const icerik = JSON.stringify({ tarih: new Date().toISOString(), tablolar });
  const damga = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const dosya = `yedek-${damga}.json`;
  const boyut = Buffer.byteLength(icerik, "utf8");
  await calistir("INSERT INTO db_backups (dosya, boyut, icerik) VALUES ($1, $2, $3)", [dosya, boyut, icerik]);
  return { dosya, boyut };
}

export async function yedekListesi(): Promise<Array<{ dosya: string; boyut: number; tarih: string }>> {
  const rows = await sorgu<{ dosya: string; boyut: number; created_at: string }>(
    "SELECT dosya, boyut, created_at FROM db_backups ORDER BY id DESC"
  );
  return rows.map((r) => ({ dosya: r.dosya, boyut: Number(r.boyut), tarih: r.created_at }));
}
