import { NextRequest, NextResponse } from "next/server";
import { kullaniciyiDogrula, sessionOlustur } from "@/lib/db";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = (body.email || "").toString();
  const password = (body.password || "").toString();
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "E-posta ve şifre gerekli" }, { status: 400 });
  }
  const u = await kullaniciyiDogrula(email, password);
  if (!u) {
    return NextResponse.json({ ok: false, error: "E-posta veya şifre hatalı" }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    token: await sessionOlustur(u.id),
    user: {
      id: String(u.id),
      name: u.name,
      email: u.email,
      piUsername: u.pi_username || "",
      piUid: u.pi_username || "",
      role: u.role,
    },
  });
}
