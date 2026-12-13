import { NextRequest, NextResponse } from "next/server";
import { rengeGoreBul, analizEt } from "@/lib/rakip-veri";

// Ürün fotoğrafından (baskın renk + dosya adı) aynı ürünü bulan ve
// rakip fiyat analizi döndüren uç.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const avg =
    body.avgColor && typeof body.avgColor.r === "number"
      ? { r: body.avgColor.r, g: body.avgColor.g, b: body.avgColor.b }
      : null;
  const fileName = (body.fileName || "").toString();

  if (!avg && !fileName) {
    return NextResponse.json({ ok: false, error: "Fotoğraf bilgisi eksik" }, { status: 400 });
  }

  const adaylar = rengeGoreBul(avg, fileName).slice(0, 3);
  const candidates = adaylar.map((u) => {
    const a = analizEt(u);
    return {
      id: u.id,
      urun: u.urun,
      img: u.img,
      satıcılar: u.satıcılar,
      seninFiyat: a.seninFiyat,
      enUcuz: a.enUcuz,
      fark: a.fark,
      oneri: a.oneri,
    };
  });

  return NextResponse.json({ ok: true, candidates });
}
