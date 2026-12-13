import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// Bildirimler: admin duyurusu gönderir, üyeler kendine uygunları görür.
// GET: admin başlıklarıyla (tümü) veya ?userId=&role= ile üye görünümü.
// POST: admin yetkisiyle yeni duyuru/bildirim oluşturur.

const adminEmail = () => process.env.ADMIN_EMAIL || "seyirevihasan@gmail.com";
const adminPassword = () => process.env.ADMIN_PASSWORD || "12345678";

function isAdminHeader(request: NextRequest): boolean {
  return (
    request.headers.get("x-admin-email") === adminEmail() &&
    request.headers.get("x-admin-password") === adminPassword()
  );
}

export async function GET(request: NextRequest) {
  const isAdmin = isAdminHeader(request);
  const userId = request.nextUrl.searchParams.get("userId");
  const role = request.nextUrl.searchParams.get("role") || "";
  if (!isAdmin && !userId) {
    return NextResponse.json({ ok: false, error: "Yetki gerekli" }, { status: 401 });
  }
  const db = getDb();
  const rows = db.prepare("SELECT * FROM notifications ORDER BY id DESC").all() as any[];
  const filtered = isAdmin
    ? rows
    : rows.filter(
        (r) =>
          r.status === "gonderildi" &&
          (r.user_id === Number(userId) ||
            r.target === "all" ||
            (r.target === "sellers" && (role === "artisan" || role === "admin")))
      );
  return NextResponse.json({ ok: true, bildirimler: filtered });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const isAdmin =
    (body.adminEmail || "").toString() === adminEmail() &&
    (body.adminPassword || "").toString() === adminPassword();
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const title = (body.title || "").toString().trim();
  const text = (body.body || body.message || "").toString().trim();
  if (!title || !text) {
    return NextResponse.json({ ok: false, error: "Başlık ve mesaj gerekli" }, { status: 400 });
  }
  const hedefler = ["all", "vip", "passive", "sellers"];
  const kanallar = ["push", "email", "sms"];
  const target = hedefler.includes((body.target || "").toString()) ? (body.target as string) : "all";
  const channel = kanallar.includes((body.channel || "").toString()) ? (body.channel as string) : "push";
  const status = body.status === "taslak" ? "taslak" : "gonderildi";
  const userId =
    body.userId != null && String(body.userId).trim() !== "" ? parseInt(String(body.userId), 10) || null : null;

  const db = getDb();
  const res: any = db
    .prepare(
      "INSERT INTO notifications (user_id, title, body, type, target, channel, status) VALUES (?, ?, ?, 'broadcast', ?, ?, ?)"
    )
    .run(userId, title, text, target, channel, status);
  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
}
