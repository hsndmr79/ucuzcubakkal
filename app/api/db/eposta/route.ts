import { NextRequest, NextResponse } from "next/server";
import { getDb, adminYetki } from "@/lib/db";
import { epostaKuyrugaEkle } from "@/lib/eposta";

// E-posta çıkış kutusu: POST admin test/tekli gönderim kuyruğu, GET admin listesi.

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
  const epostalar = db.prepare("SELECT * FROM emails_outbox ORDER BY id DESC LIMIT 30").all();
  return NextResponse.json({ ok: true, epostalar });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const yetkili = adminYetki(
    request.headers.get("authorization") || undefined,
    (body.adminEmail || "").toString() || undefined,
    (body.adminPassword || "").toString() || undefined
  );
  if (!yetkili) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const to = (body.to || "").toString().trim();
  const subject = (body.subject || "").toString().trim();
  const text = (body.body || "").toString();
  if (!to.includes("@") || !subject) {
    return NextResponse.json({ ok: false, error: "Geçerli alıcı ve konu gerekli" }, { status: 400 });
  }
  const id = epostaKuyrugaEkle(to, subject, text);
  return NextResponse.json({ ok: true, id, simule: !process.env.SMTP_HOST }, { status: 201 });
}
