import { NextRequest, NextResponse } from "next/server";
import { adminYetki, sessionKullanici, sorgu, tekil } from "@/lib/db";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

// Satıcı başvuruları. Selfie, vergi/TC numarası ve ürün fotoğrafları bilerek alınmaz.
const METIN_ALANLARI = ["email", "phone", "city", "country", "category", "bio", "storeName"] as const;

export async function POST(request: NextRequest) {
  if (sinirAsildi(`basvuru:${istemciIp(request)}`, 5, 60000)) {
    return NextResponse.json({ ok: false, error: "Çok fazla istek; biraz bekleyin" }, { status: 429 });
  }
  const yetki = request.headers.get("authorization") || "";
  const u = yetki.startsWith("Bearer ") ? await sessionKullanici(yetki.slice(7)) : null;
  if (!u) return NextResponse.json({ ok: false, error: "Pi hesabıyla giriş gerekli" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const veri: Record<string, unknown> = {};
  for (const a of METIN_ALANLARI) veri[a] = (body[a] ?? "").toString().trim().slice(0, a === "bio" ? 2000 : 200);
  if (!veri.storeName || !veri.email) {
    return NextResponse.json({ ok: false, error: "Mağaza adı ve e-posta gerekli" }, { status: 400 });
  }
  veri.sellerType = body.sellerType === "corporate" ? "corporate" : "individual";
  veri.ownCargo = !!body.ownCargo;
  veri.shippingCountries = Array.isArray(body.shippingCountries)
    ? body.shippingCountries.slice(0, 60).map((x: unknown) => String(x).slice(0, 60))
    : [];
  // Pi kullanıcı adı formdan değil oturumdan alınır; onayda satıcı yapılacak hesap budur
  veri.piUsername = u.pi_username || "";
  const r: any = await tekil("INSERT INTO satici_basvurulari (user_id, veri) VALUES ($1, $2) RETURNING id", [
    u.id,
    JSON.stringify(veri),
  ]);
  return NextResponse.json({ ok: true, id: Number(r.id) }, { status: 201 });
}

export async function GET(request: NextRequest) {
  if (!(await adminYetki(request.headers.get("authorization") || undefined))) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const rows = await sorgu("SELECT * FROM satici_basvurulari ORDER BY id DESC");
  return NextResponse.json({
    ok: true,
    basvurular: rows.map((r: any) => ({ ...JSON.parse(r.veri), id: r.id, durum: r.durum, tarih: r.created_at.slice(0, 10) })),
  });
}

export async function PATCH(request: NextRequest) {
  if (!(await adminYetki(request.headers.get("authorization") || undefined))) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const id = parseInt(body.id, 10);
  if (!id || !["bekliyor", "incelemede", "onaylandi", "reddedildi"].includes(body.durum)) {
    return NextResponse.json({ ok: false, error: "Başvuru ve geçerli durum gerekli" }, { status: 400 });
  }
  const r = await tekil("UPDATE satici_basvurulari SET durum = $1 WHERE id = $2 RETURNING id", [body.durum, id]);
  return r ? NextResponse.json({ ok: true }) : NextResponse.json({ ok: false, error: "Başvuru bulunamadı" }, { status: 404 });
}
