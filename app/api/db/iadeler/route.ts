import { NextRequest, NextResponse } from "next/server";
import { tekil, sorgu, adminYetki, sessionKullanici } from "@/lib/db";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

// İade talepleri kuyruğu.
// POST: üye iade talebi oluşturur (durum 'bekliyor').
// GET: admin listesi (x-admin-email / x-admin-password başlıkları gerekli).
// PATCH: admin durumu günceller (onaylandi/reddedildi) — gövdede admin bilgileri.

async function headerAdmini(request: NextRequest): Promise<boolean> {
  return adminYetki(
    request.headers.get("authorization") || undefined,
    request.headers.get("x-admin-email") || undefined,
    request.headers.get("x-admin-password") || undefined
  );
}

export async function GET(request: NextRequest) {
  if (!(await headerAdmini(request))) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const iadeler = await sorgu("SELECT * FROM returns ORDER BY id DESC");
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
  // Sipariş numarası verildiyse sipariş, isteği yapan üyenin olmalı
  if (orderId) {
    const yetki = request.headers.get("authorization") || "";
    const u = yetki.startsWith("Bearer ") ? await sessionKullanici(yetki.slice(7)) : null;
    const siparis = u && (await tekil(
      "SELECT id FROM orders WHERE id = $1 AND (buyer_id = $2 OR (buyer_id IS NULL AND customer_name = $3))",
      [orderId, u.id, u.pi_username || ""]
    ));
    if (!siparis) return NextResponse.json({ ok: false, error: "Sipariş bulunamadı" }, { status: 404 });
  }
  const res: any = await tekil(
    "INSERT INTO returns (order_id, product_name, customer_name, amount, reason) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [
      orderId,
      productName,
      (body.customerName || "Üye").toString(),
      amount,
      (body.reason || "İade talebi").toString(),
    ]
  );
  return NextResponse.json({ ok: true, id: Number(res.id) }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const isAdmin = await adminYetki(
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
  const guncel: any = await tekil("UPDATE returns SET status = $1 WHERE id = $2 RETURNING id", [status, id]);
  if (!guncel) {
    return NextResponse.json({ ok: false, error: "İade talebi bulunamadı" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, id, status });
}
