import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// Admin paneli için kullanıcı listesi (üyeler + satıcılar tek kaynaktan).
// Yetki: x-admin-email / x-admin-password başlıkları (demo: ana hesap; üretimde ortam değişkenleri).
export async function GET(request: NextRequest) {
  const adminEmail = process.env.ADMIN_EMAIL || "seyirevihasan@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "12345678";
  const e = request.headers.get("x-admin-email") || "";
  const p = request.headers.get("x-admin-password") || "";
  if (e !== adminEmail || p !== adminPassword) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }

  const db = getDb();
  const users = db
    .prepare("SELECT id, email, name, pi_username, role, created_at FROM users ORDER BY id ASC")
    .all() as Array<Record<string, any>>;

  const kullanicilar = users.map((u) => {
    const sip = db
      .prepare("SELECT COUNT(*) AS n, COALESCE(SUM(total), 0) AS t FROM orders WHERE customer_name = ?")
      .get(u.name) as any;
    const urun = db
      .prepare("SELECT COUNT(*) AS n, COALESCE(SUM(sold), 0) AS s FROM products WHERE seller_id = ?")
      .get(u.id) as any;
    const satis = db
      .prepare("SELECT COALESCE(SUM(total), 0) AS t FROM orders WHERE seller_id = ?")
      .get(u.id) as any;
    return {
      ...u,
      orders: sip?.n ?? 0,
      totalSpent: sip?.t ?? 0,
      products: urun?.n ?? 0,
      sales: urun?.s ?? 0,
      revenue: satis?.t ?? 0,
    };
  });

  return NextResponse.json({ ok: true, kullanicilar });
}
