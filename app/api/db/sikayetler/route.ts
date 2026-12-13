import { NextRequest, NextResponse } from "next/server";
import { getDb, adminYetki } from "@/lib/db";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

// Ürün şikayetleri: üyeler ürün sayfasından şikayet eder, admin denetim kuyruğunda görür.
// POST: yeni şikayet (herkese açık demo akışı). GET: admin yetkisiyle liste.

export async function GET(request: NextRequest) {
  const yetkili = adminYetki(
    request.headers.get("authorization") || undefined,
    request.headers.get("x-admin-email") || undefined,
    request.headers.get("x-admin-password") || undefined
  );
  if (!yetkili) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const db = getDb();
  const sikayetler = db.prepare("SELECT * FROM product_reports ORDER BY id DESC").all();
  return NextResponse.json({ ok: true, sikayetler });
}

export async function POST(request: NextRequest) {
  if (sinirAsildi(`sikayet:${istemciIp(request)}`, 10, 60000)) {
    return NextResponse.json({ ok: false, error: "Çok fazla istek; biraz bekleyin" }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const productName = (body.productName || "").toString().trim();
  if (!productName) {
    return NextResponse.json({ ok: false, error: "Ürün adı gerekli" }, { status: 400 });
  }
  const productId =
    body.productId != null && String(body.productId).trim() !== ""
      ? parseInt(String(body.productId), 10) || null
      : null;
  const db = getDb();
  const res: any = db
    .prepare(
      "INSERT INTO product_reports (product_id, product_name, reporter_name, reason, detail) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      productId,
      productName,
      (body.reporterName || "Üye").toString(),
      (body.reason || "Diğer").toString(),
      (body.detail || "").toString()
    );
  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
}
