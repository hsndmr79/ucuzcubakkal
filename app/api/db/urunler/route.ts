import { NextRequest, NextResponse } from "next/server";
import { tekil, sorgu, calistir, saticiYetki, adminYetki } from "@/lib/db";
import { yasakliIcerikKontrolu } from "@/lib/icerik-filtre";

export async function GET() {
  const rows = (await sorgu(
    `SELECT p.id, p.name, p.description, p.price, p.cost, p.stock, p.category, p.subcategory,
            p.status, p.image, p.seo_title, p.seo_desc, p.slug, p.tags, p.sold, p.rating, p.views,
            u.name AS seller_name, u.pi_username
     FROM products p JOIN users u ON u.id = p.seller_id
     ORDER BY p.id ASC`
  )) as any[];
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
  const seller = await saticiYetki(request.headers.get("authorization") || undefined, (body.email || "").toString(), (body.password || "").toString());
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
  const tags = Array.isArray(body.tags) ? body.tags : [];
  const res: any = await tekil(
    `INSERT INTO products
     (seller_id, name, description, price, cost, stock, category, subcategory, status, image, seo_title, seo_desc, slug, tags)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING id`,
    [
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
      JSON.stringify(tags),
    ]
  );
  return NextResponse.json(
    { ok: true, id: Number(res.id), ...(denetimSebepleri.length ? { denetim: denetimSebepleri } : {}) },
    { status: 201 }
  );
}

// Kısmi güncelleme: fiyat / stok / durum / alanlar
export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  // Admin modu: denetim amacıyla ürün durumunu (yayına al / yayından kaldır) yönetebilir
  const isAdmin = await adminYetki(
    request.headers.get("authorization") || undefined,
    (body.email || "").toString() || undefined,
    (body.password || "").toString() || undefined
  );
  const seller = isAdmin
    ? null
    : await saticiYetki(request.headers.get("authorization") || undefined, (body.email || "").toString(), (body.password || "").toString());
  if (!isAdmin && !seller) return NextResponse.json({ ok: false, error: "Satıcı girişi doğrulanamadı" }, { status: 401 });
  const id = parseInt(body.id, 10);
  if (!id) return NextResponse.json({ ok: false, error: "Ürün id gerekli" }, { status: 400 });
  const mevcut: any = isAdmin
    ? await tekil("SELECT * FROM products WHERE id = $1", [id])
    : await tekil("SELECT * FROM products WHERE id = $1 AND seller_id = $2", [id, seller!.sellerId]);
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
  await calistir(
    `UPDATE products SET name=$1, description=$2, price=$3, stock=$4, category=$5, subcategory=$6, status=$7, image=$8, seo_title=$9, seo_desc=$10, slug=$11, tags=$12 WHERE id=$13`,
    [alanlar.name, alanlar.description, alanlar.price, alanlar.stock, alanlar.category, alanlar.subcategory, alanlar.status, alanlar.image, alanlar.seo_title, alanlar.seo_desc, alanlar.slug, alanlar.tags, id]
  );
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const seller = await saticiYetki(request.headers.get("authorization") || undefined, (body.email || "").toString(), (body.password || "").toString());
  if (!seller) return NextResponse.json({ ok: false, error: "Satıcı girişi doğrulanamadı" }, { status: 401 });
  const id = parseInt(body.id, 10);
  if (!id) return NextResponse.json({ ok: false, error: "Ürün id gerekli" }, { status: 400 });
  const silinen: any = await tekil("DELETE FROM products WHERE id = $1 AND seller_id = $2 RETURNING id", [id, seller.sellerId]);
  if (!silinen) return NextResponse.json({ ok: false, error: "Ürün bulunamadı" }, { status: 404 });
  return NextResponse.json({ ok: true, id });
}
