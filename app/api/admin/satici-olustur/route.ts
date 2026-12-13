import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/db-sql";

// Admin yetkili satıcı hesabı oluşturma (başvuru onayı akışı).
// Kimlik doğrulama: ortam değişkenlerindeki admin bilgileri (demo varsayılanı ana hesap).
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const adminEmail = process.env.ADMIN_EMAIL || "seyirevihasan@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "12345678";
  const isAdmin =
    (body.adminEmail || "").toString() === adminEmail &&
    (body.adminPassword || "").toString() === adminPassword;
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }

  const email = (body.email || "").toString().trim().toLowerCase();
  const ad = (body.name || "").toString().trim();
  const piUsername = (body.piUsername || "").toString().trim();
  if (!email || !ad) {
    return NextResponse.json({ ok: false, error: "E-posta ve ad gerekli" }, { status: 400 });
  }

  const db = getDb();
  const mevcut: any = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (mevcut) {
    return NextResponse.json({ ok: true, id: mevcut.id, mevcut: true });
  }

  const geciciSifre =
    (body.password || "").toString() || `ucuzcu-${Math.random().toString(36).slice(2, 8)}`;
  const salt = randomBytes(16).toString("hex");
  const res: any = db
    .prepare(
      "INSERT INTO users (email, password_hash, password_salt, name, pi_username, role) VALUES (?, ?, ?, ?, ?, 'artisan')"
    )
    .run(email, hashPassword(geciciSifre, salt), salt, ad, piUsername || null);

  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid), geciciSifre });
}
