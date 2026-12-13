import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { tekil, adminYetki } from "@/lib/db";
import { hashPassword } from "@/lib/db-sql";

// Admin yetkili satıcı hesabı oluşturma (başvuru onayı akışı).
// Kimlik doğrulama: ortam değişkenlerindeki admin bilgileri (demo varsayılanı ana hesap).
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const isAdmin = await adminYetki(
    request.headers.get("authorization") || undefined,
    (body.adminEmail || "").toString() || undefined,
    (body.adminPassword || "").toString() || undefined
  );
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }

  const email = (body.email || "").toString().trim().toLowerCase();
  const ad = (body.name || "").toString().trim();
  const piUsername = (body.piUsername || "").toString().trim();
  if (!email || !ad) {
    return NextResponse.json({ ok: false, error: "E-posta ve ad gerekli" }, { status: 400 });
  }

  // Panel girişi Pi hesabıyla yapılır: Pi kullanıcı adı zaten kayıtlıysa (alıcı olarak
  // Pi ile giriş yapmışsa) o hesabı satıcıya yükselt.
  if (piUsername) {
    const piHesap: any = await tekil(
      "UPDATE users SET role = 'artisan', name = $2 WHERE pi_username = $1 AND role = 'buyer' RETURNING id",
      [piUsername, ad]
    );
    if (piHesap) return NextResponse.json({ ok: true, id: Number(piHesap.id), mevcut: true });
  }

  const mevcut: any = await tekil("SELECT id FROM users WHERE email = $1", [email]);
  if (mevcut) {
    if (piUsername) {
      await tekil(
        "UPDATE users SET role = 'artisan', pi_username = COALESCE(pi_username, $2) WHERE id = $1 RETURNING id",
        [mevcut.id, piUsername]
      );
    }
    return NextResponse.json({ ok: true, id: mevcut.id, mevcut: true });
  }
  if (!piUsername) {
    return NextResponse.json({ ok: false, error: "Satıcının Pi kullanıcı adı gerekli (panel girişi Pi ile yapılır)" }, { status: 400 });
  }

  // Şifreyle giriş yoktur; tablo zorunlu kıldığı için rastgele, bilinmeyen bir değer saklanır.
  const geciciSifre = randomBytes(32).toString("hex");
  const salt = randomBytes(16).toString("hex");
  const res: any = await tekil(
    "INSERT INTO users (email, password_hash, password_salt, name, pi_username, role) VALUES ($1, $2, $3, $4, $5, 'artisan') RETURNING id",
    [email, hashPassword(geciciSifre, salt), salt, ad, piUsername || null]
  );

  return NextResponse.json({ ok: true, id: Number(res.id) });
}
