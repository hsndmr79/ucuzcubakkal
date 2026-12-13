import { NextRequest, NextResponse } from "next/server";
import { getDb, saticiYetki, adminYetki } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const orders = db.prepare("SELECT * FROM orders ORDER BY id ASC").all() as any[];
  const items = db.prepare("SELECT * FROM order_items").all() as any[];
  const byOrder = new Map<number, any[]>();
  for (const it of items) {
    const arr = byOrder.get(it.order_id) || [];
    arr.push(it);
    byOrder.set(it.order_id, arr);
  }
  return NextResponse.json({
    ok: true,
    siparisler: orders.map((o) => ({ ...o, items: byOrder.get(o.id) || [] })),
  });
}

const GECISLER: Record<string, string[]> = {
  pending: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  // Admin modu: sunucu tarafı admin doğrulaması (Bearer token veya admin bilgileri)
  const isAdmin = adminYetki(
    request.headers.get("authorization") || undefined,
    (body.email || "").toString() || undefined,
    (body.password || "").toString() || undefined
  );
  const seller = isAdmin
    ? null
    : saticiYetki(request.headers.get("authorization") || undefined, (body.email || "").toString(), (body.password || "").toString());
  if (!isAdmin && !seller) {
    return NextResponse.json({ ok: false, error: "Satıcı girişi doğrulanamadı" }, { status: 401 });
  }
  const id = parseInt(body.id, 10);
  const status = (body.status || "").toString();
  if (!id || !status) {
    return NextResponse.json({ ok: false, error: "Sipariş ve durum gerekli" }, { status: 400 });
  }
  const db = getDb();
  const order: any = isAdmin
    ? db.prepare("SELECT * FROM orders WHERE id = ?").get(id)
    : db.prepare("SELECT * FROM orders WHERE id = ? AND seller_id = ?").get(id, seller!.sellerId);
  if (!order) {
    return NextResponse.json({ ok: false, error: "Sipariş bulunamadı" }, { status: 404 });
  }
  const allowed = GECISLER[order.status] || [];
  if (!allowed.includes(status)) {
    return NextResponse.json(
      { ok: false, error: `Geçiş yapılamaz: ${order.status} -> ${status}` },
      { status: 400 }
    );
  }
  db.prepare("UPDATE orders SET status = ?, tracking_no = ? WHERE id = ?").run(
    status,
    (body.trackingNo || order.tracking_no || "").toString(),
    id
  );
  // Teslimde hakediş kaydı oluşur (emanet çözülür, ödeme beklemeye alınır)
  if (status === "delivered") {
    try {
      const mevcutHakedis: any = db.prepare("SELECT id FROM seller_payments WHERE order_id = ?").get(id);
      if (!mevcutHakedis) {
        db.prepare("INSERT INTO seller_payments (seller_id, order_id, amount) VALUES (?, ?, ?)").run(
          order.seller_id,
          id,
          order.total
        );
      }
    } catch {
      /* hakediş kaydı kritik değil; sipariş durumu yine de geçerli */
    }
  }
  return NextResponse.json({ ok: true, id, status });
}
