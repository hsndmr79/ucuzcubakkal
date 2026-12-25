import { NextRequest, NextResponse } from "next/server";
import { tekil, sorgu, calistir, adminYetki, sessionKullanici } from "@/lib/db";
import { epostaKuyrugaEkle } from "@/lib/eposta";

// Bildirimler: admin duyurusu gönderir, üyeler kendine uygunları görür.
// GET: admin başlıklarıyla (tümü) veya oturum sahibinin görünümü. Kişiye özel kayıtlar
// istemcinin gönderdiği kimliğe göre değil, yalnızca oturuma göre açılır.
// POST: admin yetkisiyle yeni duyuru/bildirim oluşturur.

// Zamanı gelen planlı duyuruları yayına al (her istekte tembel zamanlayıcı)
async function planlilariYayinla() {
  try {
    await calistir(
      "UPDATE notifications SET status = 'gonderildi' WHERE status = 'planli' AND scheduled_at IS NOT NULL AND scheduled_at <= to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')"
    );
  } catch {
    /* tablo/sütun yoksa yok say */
  }
}

async function isAdminHeader(request: NextRequest): Promise<boolean> {
  return adminYetki(
    request.headers.get("authorization") || undefined,
    request.headers.get("x-admin-email") || undefined,
    request.headers.get("x-admin-password") || undefined
  );
}

export async function GET(request: NextRequest) {
  const isAdmin = await isAdminHeader(request);
  const yetki = request.headers.get("authorization") || "";
  const u = !isAdmin && yetki.startsWith("Bearer ") ? await sessionKullanici(yetki.slice(7)) : null;
  if (!isAdmin && !u) {
    return NextResponse.json({ ok: false, error: "Yetki gerekli" }, { status: 401 });
  }
  await planlilariYayinla();
  const rows = (await sorgu("SELECT * FROM notifications ORDER BY id DESC")) as any[];
  const filtered = isAdmin
    ? rows
    : rows.filter(
        (r) =>
          r.status === "gonderildi" &&
          (r.user_id != null
            ? r.user_id === u!.id
            : r.target === "all" || (r.target === "sellers" && (u!.role === "artisan" || u!.role === "admin")))
      );
  return NextResponse.json({ ok: true, bildirimler: filtered });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const isAdmin = await adminYetki(
    request.headers.get("authorization") || undefined,
    (body.adminEmail || "").toString() || undefined,
    (body.adminPassword || "").toString() || undefined
  );
  if (!isAdmin) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const title = (body.title || "").toString().trim();
  const text = (body.body || body.message || "").toString().trim();
  if (!title || !text) {
    return NextResponse.json({ ok: false, error: "Başlık ve mesaj gerekli" }, { status: 400 });
  }
  const hedefler = ["all", "vip", "passive", "sellers"];
  const kanallar = ["push", "email", "sms"];
  const target = hedefler.includes((body.target || "").toString()) ? (body.target as string) : "all";
  const channel = kanallar.includes((body.channel || "").toString()) ? (body.channel as string) : "push";
  const planTarihi = typeof body.scheduledAt === "string" && body.scheduledAt.trim() !== "" ? new Date(body.scheduledAt) : null;
  const gecerliPlan =
    planTarihi && !isNaN(planTarihi.getTime()) ? planTarihi.toISOString().slice(0, 19).replace("T", " ") : null;
  const status =
    body.status === "taslak" ? "taslak" : gecerliPlan && planTarihi!.getTime() > Date.now() ? "planli" : "gonderildi";
  const userId =
    body.userId != null && String(body.userId).trim() !== "" ? parseInt(String(body.userId), 10) || null : null;

  await planlilariYayinla();
  const res: any = await tekil(
    "INSERT INTO notifications (user_id, title, body, type, target, channel, status, scheduled_at) VALUES ($1, $2, $3, 'broadcast', $4, $5, $6, $7) RETURNING id",
    [userId, title, text, target, channel, status, gecerliPlan]
  );
  // E-posta kanalı: hedef kitlenin kullanıcılarına kuyruğa al
  if (channel === "email") {
    try {
      const hedefler = (await (target === "sellers"
        ? sorgu("SELECT email FROM users WHERE role IN ('artisan','admin','yonetici','moderator','destek')")
        : sorgu("SELECT email FROM users"))) as Array<{ email: string }>;
      for (const u of hedefler) await epostaKuyrugaEkle(u.email, title, text);
    } catch {}
  }
  return NextResponse.json({ ok: true, id: Number(res.id) }, { status: 201 });
}
