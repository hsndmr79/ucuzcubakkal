import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const say = (t: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as any).n;
  return NextResponse.json({
    ok: true,
    sureSn: Math.round(process.uptime()),
    db: "sqlite:data/ucuzcubakkal.db",
    kullanicilar: say("users"),
    urunler: say("products"),
    siparisler: say("orders"),
    yorumlar: say("reviews"),
  });
}
