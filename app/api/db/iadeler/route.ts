import { NextRequest, NextResponse } from "next/server";
import { getDb, adminYetki } from "@/lib/db";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

// İade talepleri kuyruğu.
// POST: üye iade talebi oluşturur (durum 'bekliyor').
// GET: admin listesi (x-admin-email / x-admin-password başlıkları gerekli).
// PATCH: admin durumu günceller (onaylandi/reddedildi) — gövdede admin bilgileri.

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
  const iadeler = db.prepare("SELECT * FROM returns ORDER BY id DESC").all();
  return NextResponse.json({ ok: true, iadeler });
}

export async function POST(request: NextRequest) {
  if (sinirAsildi(`iade:${istemciIp(request)}`, 10, 60000)) {
    return NextResponse.json({ ok: false, error: "Çok fazla istek; biraz bekleyin" }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const productName = (body.productName || "").toString().trim();
  const amount = Number(body.amount) || 0;
  if (!productName || amount <= 0) {
    return NextResponse.json({ ok: false, error: "Ürün adı ve tutar gerekli" }, { status: 400 });
  }
  const orderId = body.orderId != null && String(body.orderId).trim() !== "" ? parseInt(String(body.orderId), 10) || null : null;
  const db = getDb();
  const res: any = db
    .prepare(
      "INSERT INTO returns (order_id, product_name, customer_name, amount, reason) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      orderId,
      productName,
      (body.customerName || "Üye").toString(),
      amount,
      (body.reason || "İade talebi").toString()
    );
  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const isAdmin = adminYetki(
    request.headers.get("authorization") || undefined,
    (body.email || "").toString() || undefined,
    (body.password || "").toString() || undefined
  );
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const id = parseInt(body.id, 10);
  const status = (body.status || "").toString();
  if (!id || !["onaylandi", "reddedildi", "bekliyor"].includes(status)) {
    return NextResponse.json({ ok: false, error: "İade id ve geçerli durum gerekli" }, { status: 400 });
  }
  const db = getDb();
  const res: any = db.prepare("UPDATE returns SET status = ? WHERE id = ?").run(status, id);
  if (!res.changes) {
    return NextResponse.json({ ok: false, error: "İade talebi bulunamadı" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, id, status });
}
