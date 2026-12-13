import { NextRequest, NextResponse } from "next/server";
import { tekil, sessionOlustur, kullaniciyiDogrula } from "@/lib/db";
import { tumPermler, varsayilanPermler, ADMIN_ROLLERI } from "@/lib/admin-perms";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

// Admin girişi: kimlik doğrulaması sunucuda yapılır, oturum tokenı + izinler döner.
// Kabul edilenler: ortam değişkenlerindeki ana hesap çifti ya da veritabanında
// yönetici rolü/izinleri tanımlı kullanıcılar.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const kullanici = (body.kullanici || body.email || body.username || "").toString().trim();
  const sifre = (body.sifre || body.password || "").toString();
  if (sinirAsildi(`giris:${istemciIp(request)}:${kullanici.toLocaleLowerCase("tr-TR")}`, 5, 60000)) {
    return NextResponse.json({ ok: false, error: "Çok fazla deneme; biraz bekleyin" }, { status: 429 });
  }

  const adminEmail = process.env.ADMIN_EMAIL || "seyirevihasan@gmail.com";
  // Şifreler yalnızca ortam değişkenlerinden okunur (koda yazılı varsayılan yok).
  // Tanımlı değilse ana hesapla şifreli giriş kapalıdır.
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const adminUsername = process.env.ADMIN_USERNAME || "";
  const adminUserPassword = process.env.ADMIN_USER_PASSWORD || "";

  const epostaTamam =
    !!adminPassword &&
    kullanici.toLocaleLowerCase("tr-TR") === adminEmail.toLocaleLowerCase("tr-TR") &&
    sifre === adminPassword;
  const kullaniciTamam = !!adminUsername && !!adminUserPassword && kullanici === adminUsername && sifre === adminUserPassword;

  if (epostaTamam || kullaniciTamam) {
    const row: any = await tekil("SELECT id, name FROM users WHERE email = $1", [adminEmail]);
    const userId = row?.id ?? 1;
    const token = await sessionOlustur(userId);
    return NextResponse.json({
      ok: true,
      token,
      user: { id: userId, name: row?.name || "Hasan", role: "admin", perms: tumPermler() },
    });
  }

  // Veritabanı kullanıcısı (atanmış yöneticiler): e-posta + şifre doğrula, izinleri döndür
  const u = await kullaniciyiDogrula(kullanici, sifre);
  if (u) {
    const row: any = await tekil("SELECT perms FROM admin_permissions WHERE user_id = $1", [u.id]);
    let perms: Record<string, boolean>;
    try {
      perms = row?.perms ? { ...varsayilanPermler(u.role), ...JSON.parse(row.perms) } : varsayilanPermler(u.role);
    } catch {
      perms = varsayilanPermler(u.role);
    }
    const herhangiYetki = Object.values(perms).some(Boolean);
    if (ADMIN_ROLLERI.includes(u.role) || herhangiYetki) {
      const token = await sessionOlustur(u.id);
      return NextResponse.json({
        ok: true,
        token,
        user: { id: u.id, name: u.name, role: u.role, perms },
      });
    }
  }

  return NextResponse.json({ ok: false, error: "Hatalı kullanıcı adı veya şifre" }, { status: 401 });
}
