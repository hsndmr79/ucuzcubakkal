import { NextRequest, NextResponse } from "next/server";
import { tekil, sorgu, adminYetki } from "@/lib/db";

// Admin paneli için kullanıcı listesi (üyeler + satıcılar tek kaynaktan).
// Yetki: x-admin-email / x-admin-password başlıkları (demo: ana hesap; üretimde ortam değişkenleri).
export async function GET(request: NextRequest) {
  const yetkili = await adminYetki(
    request.headers.get("authorization") || undefined,
    request.headers.get("x-admin-email") || undefined,
    request.headers.get("x-admin-password") || undefined
  );
  if (!yetkili) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }

  const users = (await sorgu("SELECT id, email, name, pi_username, role, created_at FROM users ORDER BY id ASC")) as Array<
    Record<string, any>
  >;

  const kullanicilar = await Promise.all(
    users.map(async (u) => {
      const sip: any = await tekil("SELECT COUNT(*) AS n, COALESCE(SUM(total), 0) AS t FROM orders WHERE odeme = 'odendi' AND (buyer_id = $1 OR (buyer_id IS NULL AND customer_name = $2))", [
        u.id,
        u.name,
      ]);
      const urun: any = await tekil("SELECT COUNT(*) AS n, COALESCE(SUM(sold), 0) AS s FROM products WHERE seller_id = $1", [
        u.id,
      ]);
      const satis: any = await tekil("SELECT COALESCE(SUM(total), 0) AS t FROM orders WHERE seller_id = $1 AND odeme = 'odendi'", [u.id]);
      return {
        ...u,
        orders: Number(sip?.n ?? 0),
        totalSpent: Number(sip?.t ?? 0),
        products: Number(urun?.n ?? 0),
        sales: Number(urun?.s ?? 0),
        revenue: Number(satis?.t ?? 0),
      };
    })
  );

  return NextResponse.json({ ok: true, kullanicilar });
}
