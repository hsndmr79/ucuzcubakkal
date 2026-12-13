import { NextResponse } from "next/server";
import { sorgu } from "@/lib/db";

export async function GET() {
  const say = async (t: string) => {
    const rows = await sorgu(`SELECT COUNT(*) AS n FROM ${t}`);
    return Number((rows[0] as any)?.n ?? 0);
  };
  const [kullanicilar, urunler, siparisler, yorumlar] = await Promise.all([
    say("users"),
    say("products"),
    say("orders"),
    say("reviews"),
  ]);
  return NextResponse.json({
    ok: true,
    sureSn: Math.round(process.uptime()),
    db: "postgres:neon",
    kullanicilar,
    urunler,
    siparisler,
    yorumlar,
  });
}
