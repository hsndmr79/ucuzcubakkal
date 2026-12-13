import { NextRequest, NextResponse } from "next/server";
import { getDb, sessionOlustur } from "@/lib/db";

// Admin girişi: kimlik doğrulaması sunucuda yapılır, oturum tokenı döner.
// Kabul edilenler: ortam değişkenlerindeki admin e-postası/kullanıcı adı çifti.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const kullanici = (body.kullanici || body.email || body.username || "").toString().trim();
  const sifre = (body.sifre || body.password || "").toString();

  const adminEmail = process.env.ADMIN_EMAIL || "seyirevihasan@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "12345678";
  const adminUsername = process.env.ADMIN_USERNAME || "hanedan";
  const adminUserPassword = process.env.ADMIN_USER_PASSWORD || "753159";

  const epostaTamam =
    kullanici.toLocaleLowerCase("tr-TR") === adminEmail.toLocaleLowerCase("tr-TR") && sifre === adminPassword;
  const kullaniciTamam = kullanici === adminUsername && sifre === adminUserPassword;

  if (!epostaTamam && !kullaniciTamam) {
    return NextResponse.json({ ok: false, error: "Hatalı kullanıcı adı veya şifre" }, { status: 401 });
  }

  // Admin oturumu ana hesap kullanıcısına bağlanır (demo: seyirevihasan@gmail.com kaydı)
  const db = getDb();
  const row: any = db.prepare("SELECT id, name FROM users WHERE email = ?").get(adminEmail);
  const userId = row?.id ?? 1;
  const token = sessionOlustur(userId);

  return NextResponse.json({
    ok: true,
    token,
    user: { id: userId, name: row?.name || "Hasan", role: "admin" },
  });
}
