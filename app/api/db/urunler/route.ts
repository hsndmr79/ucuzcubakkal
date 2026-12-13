import { NextRequest, NextResponse } from "next/server";
import { getDb, saticiYetki, adminYetki } from "@/lib/db";
import { yasakliIcerikKontrolu } from "@/lib/icerik-filtre";

export async function GET() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.id, p.name, p.description, p.price, p.cost, p.stock, p.category, p.subcategory,
              p.status, p.image, p.seo_title, p.seo_desc, p.slug, p.tags, p.sold, p.rating, p.views,
              u.name AS seller_name, u.pi_username
       FROM products p JOIN users u ON u.id = p.seller_id
       ORDER BY p.id ASC`
    )
    .all() as any[];
  return NextResponse.json({
    ok: true,
    urunler: rows.map((r) => ({
      ...r,
      tags: (() => {
        try { return JSON.parse(r.tags || "[]"); } catch { return []; }
      })(),
    })),
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const seller = saticiYetki(request.headers.get("authorization") || undefined, (body.email || "").toString(), (body.password || "").toString());
  if (!seller) {
    return NextResponse.json({ ok: false, error: "Satıcı girişi doğrulanamadı" }, { status: 401 });
  }
  const name = (body.name || "").toString().trim();
  const price = Number(body.price) || 0;
  if (!name || price <= 0) {
    return NextResponse.json({ ok: false, error: "Ürün adı ve geçerli fiyat gerekli" }, { status: 400 });
  }
  // Yasaklı içerik filtresi: işaretli ilan moderasyon beklemesine alınır
  const denetimSebepleri = yasakliIcerikKontrolu(`${name} ${(body.description || "").toString()}`);
  const db = getDb();
  const tags = Array.isArray(body.tags) ? body.tags : [];
  const res: any = db
    .prepare(
      `INSERT INTO products
       (seller_id, name, description, price, cost, stock, category, subcategory, status, image, seo_title, seo_desc, slug, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      seller.sellerId,
      name,
      (body.description || "").toString(),
      price,
      Number(body.cost) || 0,
      parseInt(body.stock, 10) || 0,
      (body.category || "").toString(),
      (body.subcategory || "").toString(),
      denetimSebepleri.length > 0 ? "beklemede" : body.status === "active" ? "active" : "draft",
      (body.image || "").toString(),
      (body.seoTitle || body.seo_title || "").toString(),
      (body.seoDesc || body.seo_desc || "").toString(),
      (body.slug || "").toString(),
      JSON.stringify(tags)
    );
  return NextResponse.json(
    { ok: true, id: Number(res.lastInsertRowid), ...(denetimSebepleri.length ? { denetim: denetimSebepleri } : {}) },
    { status: 201 }
  );
}

// Kısmi güncelleme: fiyat / stok / durum / alanlar
export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  // Admin modu: denetim amacıyla ürün durumunu (yayına al / yayından kaldır) yönetebilir
  const isAdmin = adminYetki(
    request.headers.get("authorization") || undefined,
    (body.email || "").toString() || undefined,
    (body.password || "").toString() || undefined
  );
  const seller = isAdmin
    ? null
    : saticiYetki(request.headers.get("authorization") || undefined, (body.email || "").toString(), (body.password || "").toString());
  if (!isAdmin && !seller) return NextResponse.json({ ok: false, error: "Satıcı girişi doğrulanamadı" }, { status: 401 });
  const id = parseInt(body.id, 10);
  if (!id) return NextResponse.json({ ok: false, error: "Ürün id gerekli" }, { status: 400 });
  const db = getDb();
  const mevcut: any = isAdmin
    ? db.prepare("SELECT * FROM products WHERE id = ?").get(id)
    : db.prepare("SELECT * FROM products WHERE id = ? AND seller_id = ?").get(id, seller!.sellerId);
  if (!mevcut) return NextResponse.json({ ok: false, error: "Ürün bulunamadı" }, { status: 404 });
  const alanlar: Record<string, any> = {
    name: body.name !== undefined ? (body.name || "").toString() : mevcut.name,
    description: body.description !== undefined ? (body.description || "").toString() : mevcut.description,
    price: body.price !== undefined && Number(body.price) > 0 ? Number(body.price) : mevcut.price,
    stock: body.stock !== undefined ? parseInt(body.stock, 10) || 0 : mevcut.stock,
    category: body.category !== undefined ? (body.category || "").toString() : mevcut.category,
    subcategory: body.subcategory !== undefined ? (body.subcategory || "").toString() : mevcut.subcategory,
    status: body.status !== undefined ? (body.status === "active" ? "active" : "draft") : mevcut.status,
    image: body.image !== undefined ? (body.image || "").toString() : mevcut.image,
    seo_title: (body.seoTitle ?? body.seo_title) !== undefined ? ((body.seoTitle ?? body.seo_title) || "").toString() : mevcut.seo_title,
    seo_desc: (body.seoDesc ?? body.seo_desc) !== undefined ? ((body.seoDesc ?? body.seo_desc) || "").toString() : mevcut.seo_desc,
    slug: body.slug !== undefined ? (body.slug || "").toString() : mevcut.slug,
    tags: Array.isArray(body.tags) ? JSON.stringify(body.tags) : mevcut.tags,
  };
  db.prepare(
    `UPDATE products SET name=?, description=?, price=?, stock=?, category=?, subcategory=?, status=?, image=?, seo_title=?, seo_desc=?, slug=?, tags=? WHERE id=?`
  ).run(alanlar.name, alanlar.description, alanlar.price, alanlar.stock, alanlar.category, alanlar.subcategory, alanlar.status, alanlar.image, alanlar.seo_title, alanlar.seo_desc, alanlar.slug, alanlar.tags, id);
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const seller = saticiYetki(request.headers.get("authorization") || undefined, (body.email || "").toString(), (body.password || "").toString());
  if (!seller) return NextResponse.json({ ok: false, error: "Satıcı girişi doğrulanamadı" }, { status: 401 });
  const id = parseInt(body.id, 10);
  if (!id) return NextResponse.json({ ok: false, error: "Ürün id gerekli" }, { status: 400 });
  const db = getDb();
  const res: any = db.prepare("DELETE FROM products WHERE id = ? AND seller_id = ?").run(id, seller.sellerId);
  if (!res.changes) return NextResponse.json({ ok: false, error: "Ürün bulunamadı" }, { status: 404 });
  return NextResponse.json({ ok: true, id });
}
