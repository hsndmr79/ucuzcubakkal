import { NextRequest, NextResponse } from "next/server";
import { getDb, adminYetki } from "@/lib/db";
import { epostaKuyrugaEkle } from "@/lib/eposta";

// Bildirimler: admin duyurusu gönderir, üyeler kendine uygunları görür.
// GET: admin başlıklarıyla (tümü) veya ?userId=&role= ile üye görünümü.
// POST: admin yetkisiyle yeni duyuru/bildirim oluşturur.

// Zamanı gelen planlı duyuruları yayına al (her istekte tembel zamanlayıcı)
function planlilariYayinla(db: ReturnType<typeof getDb>) {
  try {
    db.prepare(
      "UPDATE notifications SET status = 'gonderildi' WHERE status = 'planli' AND scheduled_at IS NOT NULL AND scheduled_at <= datetime('now')"
    ).run();
  } catch {
    /* tablo/sütun yoksa yok say */
  }
}

function isAdminHeader(request: NextRequest): boolean {
  return adminYetki(
    request.headers.get("authorization") || undefined,
    request.headers.get("x-admin-email") || undefined,
    request.headers.get("x-admin-password") || undefined
  );
}

export async function GET(request: NextRequest) {
  const isAdmin = isAdminHeader(request);
  const userId = request.nextUrl.searchParams.get("userId");
  const role = request.nextUrl.searchParams.get("role") || "";
  if (!isAdmin && !userId) {
    return NextResponse.json({ ok: false, error: "Yetki gerekli" }, { status: 401 });
  }
  const db = getDb();
  planlilariYayinla(db);
  const rows = db.prepare("SELECT * FROM notifications ORDER BY id DESC").all() as any[];
  const filtered = isAdmin
    ? rows
    : rows.filter(
        (r) =>
          r.status === "gonderildi" &&
          (r.user_id === Number(userId) ||
            r.target === "all" ||
            (r.target === "sellers" && (role === "artisan" || role === "admin")))
      );
  return NextResponse.json({ ok: true, bildirimler: filtered });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const isAdmin = adminYetki(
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

  const db = getDb();
  planlilariYayinla(db);
  const res: any = db
    .prepare(
      "INSERT INTO notifications (user_id, title, body, type, target, channel, status, scheduled_at) VALUES (?, ?, ?, 'broadcast', ?, ?, ?, ?)"
    )
    .run(userId, title, text, target, channel, status, gecerliPlan);
  // E-posta kanalı: hedef kitlenin kullanıcılarına kuyruğa al
  if (channel === "email") {
    try {
      const hedefler = (
        target === "sellers"
          ? db
              .prepare("SELECT email FROM users WHERE role IN ('artisan','admin','yonetici','moderator','destek')")
              .all()
          : db.prepare("SELECT email FROM users").all()
      ) as Array<{ email: string }>;
      for (const u of hedefler) epostaKuyrugaEkle(u.email, title, text);
    } catch {}
  }
  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
}
