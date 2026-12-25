import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { tekil, sorgu, calistir, saticiYetki, adminYetki, sessionKullanici } from "@/lib/db";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";
import { kargoUcreti } from "@/lib/kargo";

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
    orders = await sorgu("SELECT * FROM orders WHERE seller_id = $1 AND odeme = 'odendi' ORDER BY id ASC", [satici.sellerId]);
  } else if (kapsam === "tumu") {
    if (!(await adminYetki(yetki))) {
      return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
    }
    orders = await sorgu("SELECT * FROM orders ORDER BY id ASC");
  } else {
    const u = yetki?.startsWith("Bearer ") ? await sessionKullanici(yetki.slice(7)) : null;
    if (!u) return NextResponse.json({ ok: false, error: "Giriş gerekli" }, { status: 401 });
    // Pi kullanıcı adı benzersizdir; görünen ada göre eşleştirme başkasının siparişini gösterebilir.
    orders = await sorgu(
      "SELECT * FROM orders WHERE odeme = 'odendi' AND (buyer_id = $1 OR (buyer_id IS NULL AND customer_name = $2)) ORDER BY id ASC",
      [u.id, u.pi_username || ""]
    );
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
    siparisler: orders.map((o) => ({ ...o, teslimat: o.teslimat ? JSON.parse(o.teslimat) : null, items: byOrder.get(o.id) || [] })),
  });
}

// Ödemeden hemen önce çağrılır: sipariş ve teslimat adresi 'bekliyor' olarak yazılır.
// Ödeme Pi tarafından onaylanınca /api/pi/complete kaydı 'odendi' yapar.
export async function POST(request: NextRequest) {
  if (sinirAsildi(`siparis:${istemciIp(request)}`, 10, 60000)) {
    return NextResponse.json({ ok: false, error: "Çok fazla istek; biraz bekleyin" }, { status: 429 });
  }
  const yetki = request.headers.get("authorization") || "";
  const u = yetki.startsWith("Bearer ") ? await sessionKullanici(yetki.slice(7)) : null;
  if (!u) return NextResponse.json({ ok: false, error: "Oturumunuz kapanmış. Lütfen yeniden giriş yapın." }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const metin = (v: unknown, en: number) => (v ?? "").toString().trim().slice(0, en);
  const t = body.teslimat ?? {};
  const teslimat = {
    ad: metin(t.fullName, 120),
    telefon: metin(t.phone, 40),
    adres: metin(t.address, 500),
    sehir: metin(t.city, 80),
    postaKodu: metin(t.zipCode, 20),
    ulke: metin(t.country, 60),
  };
  const gelen = Array.isArray(body.items) ? body.items.slice(0, 100) : [];
  if (!teslimat.ad || !teslimat.adres || !teslimat.sehir || !gelen.length) {
    return NextResponse.json({ ok: false, error: "Ad, adres, şehir ve en az bir ürün gerekli" }, { status: 400 });
  }

  // Kayıtlı ürünün fiyatı ve satıcısı veritabanından alınır. Kayıtlı olmayan katalog
  // ürünleri yöneticinin mağazasına yazılır ki sipariş sahipsiz kalmasın.
  const urunler = await sorgu("SELECT id, name, price, seller_id FROM products WHERE status = 'active'");
  const yonetici: any = await tekil(
    "SELECT id FROM users ORDER BY (LOWER(email) = LOWER($1)) DESC, (role = 'admin') DESC, id ASC LIMIT 1",
    [process.env.ADMIN_EMAIL || ""]
  );
  const gruplar = new Map<number, Array<{ urunId: number | null; ad: string; fiyat: number; adet: number }>>();
  let araToplam = 0;
  for (const g of gelen) {
    const ad = metin(g.name, 200);
    const adet = Math.min(999, Math.max(1, parseInt(g.quantity, 10) || 1));
    const kayitli: any = urunler.find((p: any) => p.id === Number(g.productId) && p.name === ad);
    const fiyat = kayitli ? Number(kayitli.price) : Number(g.price);
    if (!ad || !(fiyat > 0)) return NextResponse.json({ ok: false, error: "Sepette geçersiz ürün var" }, { status: 400 });
    const satici = kayitli ? kayitli.seller_id : yonetici.id;
    gruplar.set(satici, [...(gruplar.get(satici) || []), { urunId: kayitli?.id ?? null, ad, fiyat, adet }]);
    araToplam += fiyat * adet;
  }
  const kargo = kargoUcreti(araToplam);
  const grup = `UCB-${Date.now()}-${randomBytes(4).toString("hex")}`;
  let ilk = true;
  for (const [saticiId, kalemler] of gruplar) {
    const toplam = kalemler.reduce((a, k) => a + k.fiyat * k.adet, 0) + (ilk ? kargo : 0);
    ilk = false;
    const o: any = await tekil(
      "INSERT INTO orders (seller_id, customer_name, total, buyer_id, teslimat, odeme, grup) VALUES ($1, $2, $3, $4, $5, 'bekliyor', $6) RETURNING id",
      [saticiId, teslimat.ad, toplam, u.id, JSON.stringify(teslimat), grup]
    );
    for (const k of kalemler) {
      await calistir("INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES ($1, $2, $3, $4, $5)", [
        o.id, k.urunId, k.ad, k.fiyat, k.adet,
      ]);
    }
  }
  return NextResponse.json({ ok: true, grup, toplam: araToplam + kargo }, { status: 201 });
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
  if (order.odeme !== "odendi" && status !== "cancelled") {
    return NextResponse.json({ ok: false, error: "Ödemesi tamamlanmamış sipariş kargoya verilemez" }, { status: 400 });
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
