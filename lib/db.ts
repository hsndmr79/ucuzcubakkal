import { DatabaseSync } from "node:sqlite";
import { randomBytes, timingSafeEqual } from "crypto";
import { existsSync, mkdirSync } from "fs";
import { join } from "path";
import { SCHEMA_SQL, seedDb, hashPassword } from "./db-sql";

// Yerel SQLite veritabanı (data/ucuzcubakkal.db). Sunucu tarafında kullanılır.
// Alan adı + kalıcı sunucu aşamasında aynı şema Postgres/Supabase'e taşınabilir.

const g = globalThis as any;

export function getDb(): DatabaseSync {
  if (!g.__ucuzcuDb) {
    const dir = join(process.cwd(), "data");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    const db = new DatabaseSync(join(dir, "ucuzcubakkal.db"));
    db.exec("PRAGMA journal_mode = WAL");
    db.exec("PRAGMA foreign_keys = ON");
    for (const sql of SCHEMA_SQL) db.exec(sql);
    seedDb(db as any);
    g.__ucuzcuDb = db;
  }
  return g.__ucuzcuDb;
}

export type DbUser = {
  id: number;
  email: string;
  name: string;
  pi_username: string | null;
  role: string;
};

export function kullaniciyiDogrula(email: string, password: string): DbUser | null {
  const db = getDb();
  const row: any = db
    .prepare("SELECT id, email, password_hash, password_salt, name, pi_username, role FROM users WHERE email = ?")
    .get(email.trim().toLowerCase());
  if (!row) return null;
  const hash = hashPassword(password, row.password_salt);
  const a = Buffer.from(hash);
  const b = Buffer.from(row.password_hash);
  if (a.length !== b.length) return null;
  if (!timingSafeEqual(a, b)) return null;
  return { id: row.id, email: row.email, name: row.name, pi_username: row.pi_username, role: row.role };
}

export function saticiyiDogrula(email: string, password: string): (DbUser & { sellerId: number }) | null {
  const u = kullaniciyiDogrula(email, password);
  if (!u || (u.role !== "artisan" && u.role !== "admin")) return null;
  return { ...u, sellerId: u.id };
}

// Oturum belirteci (demo): girişten sonra panel yazma işlemleri bununla yetkilendirilir.
export function sessionOlustur(userId: number): string {
  const g = globalThis as any;
  if (!g.__ucuzcuSessions) g.__ucuzcuSessions = new Map<string, { userId: number; exp: number }>();
  const token = randomBytes(24).toString("hex");
  g.__ucuzcuSessions.set(token, { userId, exp: Date.now() + 8 * 60 * 60 * 1000 });
  return token;
}

export function sessionKullanici(token: string): DbUser | null {
  const g = globalThis as any;
  const s = g.__ucuzcuSessions?.get(token);
  if (!s || s.exp < Date.now()) return null;
  const row: any = getDb()
    .prepare("SELECT id, email, name, pi_username, role FROM users WHERE id = ?")
    .get(s.userId);
  if (!row) return null;
  return { id: row.id, email: row.email, name: row.name, pi_username: row.pi_username, role: row.role };
}

export function saticiYetki(
  authorization: string | undefined,
  email?: string,
  password?: string
): (DbUser & { sellerId: number }) | null {
  if (authorization?.startsWith("Bearer ")) {
    const u = sessionKullanici(authorization.slice(7));
    if (u && (u.role === "artisan" || u.role === "admin")) return { ...u, sellerId: u.id };
  }
  if (email && password) return saticiyiDogrula(email, password);
  return null;
}
