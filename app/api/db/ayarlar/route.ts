import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// Platform ayarları (key-value). GET: admin başlıkları gerekli.
// PATCH: admin bilgileriyle toplu upsert (gövde: { adminEmail, adminPassword, ayarlar: {...} }).

const adminEmail = () => process.env.ADMIN_EMAIL || "seyirevihasan@gmail.com";
const adminPassword = () => process.env.ADMIN_PASSWORD || "12345678";

function headerAdmini(request: NextRequest): boolean {
  return (
    request.headers.get("x-admin-email") === adminEmail() &&
    request.headers.get("x-admin-password") === adminPassword()
  );
}

export async function GET(request: NextRequest) {
  if (!headerAdmini(request)) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const db = getDb();
  const satirlar = db.prepare("SELECT key, value FROM settings").all() as Array<{ key: string; value: string }>;
  const ayarlar: Record<string, unknown> = {};
  for (const s of satirlar) {
    try {
      ayarlar[s.key] = JSON.parse(s.value);
    } catch {
      ayarlar[s.key] = s.value;
    }
  }
  return NextResponse.json({ ok: true, ayarlar });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const isAdmin =
    (body.adminEmail || "").toString() === adminEmail() &&
    (body.adminPassword || "").toString() === adminPassword();
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const ayarlar = (body.ayarlar || {}) as Record<string, unknown>;
  const db = getDb();
  const upsert = db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  let sayi = 0;
  for (const [key, value] of Object.entries(ayarlar)) {
    if (!key || key === "apiKey") continue; // API anahtarı DB'ye yazılmaz
    upsert.run(key, JSON.stringify(value));
    sayi++;
  }
  return NextResponse.json({ ok: true, kaydedilen: sayi });
}
