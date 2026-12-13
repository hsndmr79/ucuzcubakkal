import { NextRequest, NextResponse } from "next/server";
import { getDb, adminYetki } from "@/lib/db";

// Platform ayarları (key-value). GET: admin başlıkları gerekli.
// PATCH: admin bilgileriyle toplu upsert (gövde: { adminEmail, adminPassword, ayarlar: {...} }).

function headerAdmini(request: NextRequest): boolean {
  return adminYetki(
    request.headers.get("authorization") || undefined,
    request.headers.get("x-admin-email") || undefined,
    request.headers.get("x-admin-password") || undefined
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
  const isAdmin = adminYetki(
    request.headers.get("authorization") || undefined,
    (body.adminEmail || "").toString() || undefined,
    (body.adminPassword || "").toString() || undefined
  );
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
