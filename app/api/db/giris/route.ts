import { NextResponse } from "next/server";

// E-posta + şifre ile giriş kaldırıldı: uygulamaya yalnızca Pi hesabıyla
// (Pi SDK → /api/pi/giris) giriş yapılır.
export async function POST() {
  return NextResponse.json(
    { ok: false, error: "E-posta ile giriş kapatıldı. Lütfen Pi Browser'da Pi hesabınızla giriş yapın." },
    { status: 410 }
  );
}
