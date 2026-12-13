import { NextRequest, NextResponse } from "next/server";
import { tekil, sorgu, adminYetki } from "@/lib/db";

// Satıcı hakedişleri: emanet çözülünce oluşan ödeme kayıtları.
// GET: admin listesi. POST: admin manuel kayıt. PATCH: ödendi işaretleme.

async function yetkili(request: NextRequest, body: Record<string, any>): Promise<boolean> {
  return adminYetki(
    request.headers.get("authorization") || undefined,
    (body.adminEmail || request.headers.get("x-admin-email") || "").toString() || undefined,
    (body.adminPassword || request.headers.get("x-admin-password") || "").toString() || undefined
  );
}

export async function GET(request: NextRequest) {
  if (!(await yetkili(request, {}))) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const hakedisler = await sorgu(
    `SELECT sp.id, sp.seller_id, sp.order_id, sp.amount, sp.status, sp.created_at, sp.paid_at,
            COALESCE(u.name, 'Satıcı') AS seller_name
     FROM seller_payments sp LEFT JOIN users u ON u.id = sp.seller_id
     ORDER BY sp.id DESC`
  );
  return NextResponse.json({ ok: true, hakedisler });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  if (!(await yetkili(request, body))) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const sellerId = parseInt(body.sellerId, 10);
  const amount = Number(body.amount) || 0;
  if (!sellerId || amount <= 0) {
    return NextResponse.json({ ok: false, error: "Satıcı ve geçerli tutar gerekli" }, { status: 400 });
  }
  const orderId =
    body.orderId != null && String(body.orderId).trim() !== "" ? parseInt(String(body.orderId), 10) || null : null;
  const res: any = await tekil("INSERT INTO seller_payments (seller_id, order_id, amount) VALUES ($1, $2, $3) RETURNING id", [
    sellerId,
    orderId,
    amount,
  ]);
  return NextResponse.json({ ok: true, id: Number(res.id) }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  if (!(await yetkili(request, body))) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const id = parseInt(body.id, 10);
  if (!id || body.status !== "odendi") {
    return NextResponse.json({ ok: false, error: "Geçerli id ve odendi durumu gerekli" }, { status: 400 });
  }
  const guncel: any = await tekil(
    "UPDATE seller_payments SET status = 'odendi', paid_at = to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS') WHERE id = $1 RETURNING id",
    [id]
  );
  if (!guncel) {
    return NextResponse.json({ ok: false, error: "Hakediş bulunamadı" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, id });
}
