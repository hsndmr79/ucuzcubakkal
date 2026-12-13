import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { tekil, sessionOlustur } from "@/lib/db";
import { hashPassword } from "@/lib/db-sql";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

// Pi ile giriş: istemcinin Pi.authenticate() ile aldığı accessToken burada
// Pi Platform API (/v2/me) üzerinden doğrulanır. Kullanıcı adı ve uid yalnızca
// Pi'nin döndürdüğü yanıttan alınır; istemcinin gönderdiği bilgiye güvenilmez.
// Uygulamada başka giriş yolu yoktur (Pi SDK Exclusive Authentication).

const PI_API_URL = "https://api.minepi.com";

export async function POST(request: NextRequest) {
  if (sinirAsildi(`pi-giris:${istemciIp(request)}`, 20, 60000)) {
    return NextResponse.json({ ok: false, error: "Çok fazla deneme; biraz bekleyin" }, { status: 429 });
  }

  const body = await request.json().catch(() => ({}));
  const accessToken = (body.accessToken || "").toString();
  if (!accessToken) {
    return NextResponse.json({ ok: false, error: "Pi erişim belirteci gerekli" }, { status: 400 });
  }

  let piUser: { uid: string; username: string } | null = null;
  try {
    const r = await fetch(`${PI_API_URL}/v2/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (r.ok) {
      const d = await r.json();
      if (d?.uid && d?.username) piUser = { uid: String(d.uid), username: String(d.username) };
    }
  } catch {
    /* Pi API'ye ulaşılamadı */
  }
  if (!piUser) {
    return NextResponse.json({ ok: false, error: "Pi girişi doğrulanamadı" }, { status: 401 });
  }

  // Kayıtlı kullanıcıyı Pi kullanıcı adıyla bul; yoksa alıcı olarak oluştur.
  let u: any = await tekil("SELECT id, email, name, pi_username, role FROM users WHERE pi_username = $1", [
    piUser.username,
  ]);
  if (!u) {
    const salt = randomBytes(16).toString("hex");
    // Şifre ile giriş yoktur; tablo zorunlu kıldığı için rastgele, bilinmeyen bir değer saklanır.
    const hash = hashPassword(randomBytes(32).toString("hex"), salt);
    u = await tekil(
      `INSERT INTO users (email, password_hash, password_salt, name, pi_username, role)
       VALUES ($1, $2, $3, $4, $5, 'buyer')
       ON CONFLICT (email) DO UPDATE SET pi_username = EXCLUDED.pi_username
       RETURNING id, email, name, pi_username, role`,
      [`pi_${piUser.uid}@pi.ucuzcubakkal`, hash, salt, piUser.username, piUser.username]
    );
  }

  return NextResponse.json({
    ok: true,
    token: await sessionOlustur(u.id),
    user: {
      id: String(u.id),
      name: u.name || piUser.username,
      piUsername: piUser.username,
      piUid: piUser.uid,
      role: u.role === "artisan" || u.role === "admin" ? u.role : "buyer",
    },
  });
}
