import { NextRequest, NextResponse } from "next/server";
import { tekil, sorgu, calistir, saticiYetki, adminYetki, sessionKullanici } from "@/lib/db";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

// Siparişler kişisel veri içerir; kapsam her zaman oturumdan belirlenir:
//   ?takip=NO          → oturumsuz kargo takibi: tek sipariş, ad ve not olmadan
//   ?kapsam=tumu       → yönetici: tümü
//   ?kapsam=satici     → satıcının kendi mağazasına gelen siparişler
//   (varsayılan)       → üyenin kendi verdiği siparişler
export async function GET(request: NextRequest) {
  const takip = (request.nextUrl.searchParams.get("takip") || "").trim().toUpperCase();
  if (takip) {
    if (sinirAsildi(`takip:${istemciIp(request)}`, 20, 60000)) {
      return NextResponse.json({ ok: false, error: "Çok fazla istek; biraz bekleyin" }, { status: 429 });
    }
    // Yalnızca kargo takip numarası kabul edilir; sıralı sipariş numarası tahmin edilebilir.
    const o: any =
      takip.length >= 6
        ? await tekil("SELECT id, total, status, tracking_no, created_at FROM orders WHERE UPPER(tracking_no) = $1", [takip])
        : null;
    if (!o) return NextResponse.json({ ok: true, siparisler: [] });
    const kalemler = await sorgu("SELECT name, price, qty FROM order_items WHERE order_id = $1", [o.id]);
    return NextResponse.json({ ok: true, siparisler: [{ ...o, items: kalemler }] });
  }

  const yetki = request.headers.get("authorization") || undefined;
  const kapsam = request.nextUrl.searchParams.get("kapsam");
  let orders: any[];
  if (kapsam === "satici") {
    const satici = await saticiYetki(yetki);
    if (!satici) return NextResponse.json({ ok: false, error: "Satıcı girişi gerekli" }, { status: 401 });
    orders = await sorgu("SELECT * FROM orders WHERE seller_id = $1 ORDER BY id ASC", [satici.sellerId]);
  } else if (kapsam === "tumu") {
    if (!(await adminYetki(yetki))) {
      return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
    }
    orders = await sorgu("SELECT * FROM orders ORDER BY id ASC");
  } else {
    const u = yetki?.startsWith("Bearer ") ? await sessionKullanici(yetki.slice(7)) : null;
    if (!u) return NextResponse.json({ ok: false, error: "Giriş gerekli" }, { status: 401 });
    // Pi kullanıcı adı benzersizdir; görünen ada göre eşleştirme başkasının siparişini gösterebilir.
    orders = u.pi_username
      ? await sorgu("SELECT * FROM orders WHERE customer_name = $1 ORDER BY id ASC", [u.pi_username])
      : [];
  }
  const items = (await sorgu("SELECT * FROM order_items WHERE order_id = ANY($1)", [orders.map((o) => o.id)])) as any[];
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
