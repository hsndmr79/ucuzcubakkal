import { NextRequest, NextResponse } from "next/server";
import { tekil, sorgu, adminYetki } from "@/lib/db";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

// Arama analizi: üyelerin aramaları kaydedilir (sonuç sayısıyla).
// POST: arama kaydı. GET: admin özeti (en çok arananlar + sonuçsuzlar).

export async function POST(request: NextRequest) {
  if (sinirAsildi(`arama:${istemciIp(request)}`, 30, 60000)) {
    return NextResponse.json({ ok: false, error: "Çok fazla istek; biraz bekleyin" }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const q = (body.q || "").toString().trim();
  if (q.length < 2) {
    return NextResponse.json({ ok: false, error: "Sorgu çok kısa" }, { status: 400 });
  }
  const sonuc = Math.max(0, parseInt(body.sonuc, 10) || 0);
  const res: any = await tekil("INSERT INTO search_logs (query, result_count) VALUES ($1, $2) RETURNING id", [q, sonuc]);
  return NextResponse.json({ ok: true, id: Number(res.id) }, { status: 201 });
}

export async function GET(request: NextRequest) {
  const yetkili = await adminYetki(
    request.headers.get("authorization") || undefined,
    request.headers.get("x-admin-email") || undefined,
    request.headers.get("x-admin-password") || undefined
  );
  if (!yetkili) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const topArananHam = await sorgu(
    "SELECT query, COUNT(*) AS n FROM search_logs GROUP BY query ORDER BY n DESC, query ASC LIMIT 8"
  );
  const sonucsuzHam = await sorgu(
    "SELECT query, COUNT(*) AS n FROM search_logs WHERE result_count = 0 GROUP BY query ORDER BY n DESC, query ASC LIMIT 8"
  );
  const sayiyaCevir = (rows: any[]) => rows.map((r) => ({ ...r, n: Number(r.n) }));
  return NextResponse.json({ ok: true, topAranan: sayiyaCevir(topArananHam), sonucsuz: sayiyaCevir(sonucsuzHam) });
}
