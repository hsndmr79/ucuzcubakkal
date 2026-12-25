import { NextResponse } from "next/server";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { adminYetki } from "@/lib/db";

// Asistan istatistiği: cevapsız sorular kaydı (data/ai-cevap-verilemeyenler.log)
export async function GET(request: Request) {
  const yol = join(process.cwd(), "data", "ai-cevap-verilemeyenler.log");
  if (!existsSync(yol)) {
    return NextResponse.json({ ok: true, toplam: 0, sonSorular: [] });
  }
  try {
    const satirlar = readFileSync(yol, "utf8").split("\n").filter(Boolean);
    return NextResponse.json({
      ok: true,
      toplam: satirlar.length,
      // Soru metinleri kişisel bilgi içerebilir; yalnızca yönetici görür
      sonSorular: (await adminYetki(request.headers.get("authorization") || undefined)) ? satirlar.slice(-20).reverse() : [],
    });
  } catch {
    return NextResponse.json({ ok: true, toplam: 0, sonSorular: [] });
  }
}
