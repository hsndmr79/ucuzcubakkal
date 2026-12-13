import { NextRequest, NextResponse } from "next/server";
import { tekil, sorgu, calistir, saticiYetki, adminYetki } from "@/lib/db";

export async function GET() {
  const orders = (await sorgu("SELECT * FROM orders ORDER BY id ASC")) as any[];
  const items = (await sorgu("SELECT * FROM order_items")) as any[];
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
  const isAdmin = await adminYetki(
    request.headers.get("authorization") || undefined,
    (body.email || "").toString() || undefined,
    (body.password || "").toString() || undefined
  );
  const seller = isAdmin
    ? null
    : await saticiYetki(request.headers.get("authorization") || undefined, (body.email || "").toString(), (body.password || "").toString());
  if (!isAdmin && !seller) {
    return NextResponse.json({ ok: false, error: "Satıcı girişi doğrulanamadı" }, { status: 401 });
  }
  const id = parseInt(body.id, 10);
  const status = (body.status || "").toString();
  if (!id || !status) {
    return NextResponse.json({ ok: false, error: "Sipariş ve durum gerekli" }, { status: 400 });
  }
  const order: any = isAdmin
    ? await tekil("SELECT * FROM orders WHERE id = $1", [id])
    : await tekil("SELECT * FROM orders WHERE id = $1 AND seller_id = $2", [id, seller!.sellerId]);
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
  await calistir("UPDATE orders SET status = $1, tracking_no = $2 WHERE id = $3", [
    status,
    (body.trackingNo || order.tracking_no || "").toString(),
    id,
  ]);
  // Teslimde hakediş kaydı oluşur (emanet çözülür, ödeme beklemeye alınır)
  if (status === "delivered") {
    try {
      const mevcutHakedis: any = await tekil("SELECT id FROM seller_payments WHERE order_id = $1", [id]);
      if (!mevcutHakedis) {
        await calistir("INSERT INTO seller_payments (seller_id, order_id, amount) VALUES ($1, $2, $3)", [
          order.seller_id,
          id,
          order.total,
        ]);
      }
    } catch {
      /* hakediş kaydı kritik değil; sipariş durumu yine de geçerli */
    }
  }
  return NextResponse.json({ ok: true, id, status });
}
