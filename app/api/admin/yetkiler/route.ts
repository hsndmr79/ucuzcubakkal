import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { tekil, sorgu, calistir, sessionKullanici } from "@/lib/db";
import { hashPassword } from "@/lib/db-sql";
import {
  PERM_KEYS,
  ROL_SABLONLARI,
  tumPermler,
  bosPermler,
  varsayilanPermler,
  ADMIN_ROLLERI,
  type PermMap,
} from "@/lib/admin-perms";

// Yönetici atama ve yetkilendirme ucu.
// GET: admin listesi + izinleri (admin yetkisi gerekli).
// POST: yalnızca "yonetici_atama" izni olanlar (veya ana hesap) atama/güncelleme/iptal yapabilir.

const adminEmail = () => process.env.ADMIN_EMAIL || "seyirevihasan@gmail.com";
// Ana hesap şifresi yalnızca ortam değişkeninden okunur; tanımlı değilse şifreyle giriş kapalıdır.
const adminPassword = () => process.env.ADMIN_PASSWORD || "";

function permTemizle(girdi: unknown, taban: PermMap): PermMap {
  const cikti = { ...taban };
  if (girdi && typeof girdi === "object") {
    for (const p of PERM_KEYS) {
      const v = (girdi as Record<string, unknown>)[p.k];
      if (typeof v === "boolean") cikti[p.k] = v;
    }
  }
  return cikti;
}

async function kayitliPermler(userId: number, rol: string): Promise<PermMap> {
  const row: any = await tekil("SELECT perms FROM admin_permissions WHERE user_id = $1", [userId]);
  if (!row?.perms) return varsayilanPermler(rol);
  try {
    return { ...varsayilanPermler(rol), ...JSON.parse(row.perms) };
  } catch {
    return varsayilanPermler(rol);
  }
}

type Cagiran = { userId: number | null; perms: PermMap; isMain: boolean };

async function cagiraniBul(request: NextRequest, body: Record<string, any>): Promise<Cagiran | null> {
  const auth = request.headers.get("authorization") || "";
  if (auth.startsWith("Bearer ")) {
    const u = await sessionKullanici(auth.slice(7));
    if (u) {
      const isMain = u.email === adminEmail();
      const perms = isMain ? tumPermler() : await kayitliPermler(u.id, u.role);
      return { userId: u.id, perms, isMain };
    }
  }
  const eposta = (body.adminEmail || request.headers.get("x-admin-email") || "").toString();
  const parola = (body.adminPassword || request.headers.get("x-admin-password") || "").toString();
  if (adminPassword() && eposta === adminEmail() && parola === adminPassword()) {
    const row: any = await tekil("SELECT id FROM users WHERE email = $1", [adminEmail()]);
    return { userId: row?.id ?? 1, perms: tumPermler(), isMain: true };
  }
  return null;
}

export async function GET(request: NextRequest) {
  const cagiran = await cagiraniBul(request, {});
  if (!cagiran) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const rolYerleri = ADMIN_ROLLERI.map((_, i) => `$${i + 1}`).join(",");
  const users = (await sorgu(
    `SELECT id, email, name, pi_username, role, created_at FROM users
     WHERE role IN (${rolYerleri})
        OR email = $${ADMIN_ROLLERI.length + 1}
        OR id IN (SELECT user_id FROM admin_permissions)
     ORDER BY id ASC`,
    [...ADMIN_ROLLERI, adminEmail()]
  )) as any[];
  const yoneticiler = await Promise.all(
    users.map(async (u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      piUsername: u.pi_username || "",
      role: u.role,
      createdAt: u.created_at || "",
      isMain: u.email === adminEmail(),
      perms: u.email === adminEmail() ? tumPermler() : await kayitliPermler(u.id, u.role),
    }))
  );
  return NextResponse.json({ ok: true, yoneticiler, canAssign: cagiran.perms.yonetici_atama === true });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const cagiran = await cagiraniBul(request, body);
  if (!cagiran) {
    return NextResponse.json({ ok: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  if (cagiran.perms.yonetici_atama !== true) {
    return NextResponse.json({ ok: false, error: "Yönetici atama yetkiniz yok" }, { status: 403 });
  }

  // İptal: izinleri sil + rolü buyer'a çek (ana hesap iptal edilemez)
  if (body.islem === "iptal") {
    const userId = parseInt(body.userId, 10);
    if (!userId) return NextResponse.json({ ok: false, error: "Kullanıcı id gerekli" }, { status: 400 });
    const hedef: any = await tekil("SELECT id, email FROM users WHERE id = $1", [userId]);
    if (!hedef) return NextResponse.json({ ok: false, error: "Kullanıcı bulunamadı" }, { status: 404 });
    if (hedef.email === adminEmail()) {
      return NextResponse.json({ ok: false, error: "Ana yönetici iptal edilemez" }, { status: 403 });
    }
    await calistir("DELETE FROM admin_permissions WHERE user_id = $1", [userId]);
    await calistir("UPDATE users SET role = 'buyer' WHERE id = $1", [userId]);
    return NextResponse.json({ ok: true, userId });
  }

  // Oluştur / güncelle
  const email = (body.email || "").toString().trim().toLowerCase();
  const ad = (body.name || "").toString().trim();
  const rolSablonKey = (body.rol || "yonetici").toString();
  const sablon = ROL_SABLONLARI[rolSablonKey] ?? ROL_SABLONLARI.yonetici;
  const gelenPerms = permTemizle(body.perms, { ...sablon.perms });

  let userId = parseInt(body.userId, 10) || 0;
  let geciciSifre: string | undefined;
  const mevcut: any = userId
    ? await tekil("SELECT id, email, role FROM users WHERE id = $1", [userId])
    : email
      ? await tekil("SELECT id, email, role FROM users WHERE email = $1", [email])
      : null;

  const dbRol = sablon.dbRol;
  if (mevcut) {
    userId = mevcut.id;
    await calistir("UPDATE users SET role = $1 WHERE id = $2", [dbRol, userId]);
  } else {
    if (!email || !ad) {
      return NextResponse.json({ ok: false, error: "Yeni hesap için e-posta ve ad gerekli" }, { status: 400 });
    }
    geciciSifre =
      (body.password || "").toString() || `ucuzcu-${Math.random().toString(36).slice(2, 8)}`;
    const salt = randomBytes(16).toString("hex");
    const res: any = await tekil(
      "INSERT INTO users (email, password_hash, password_salt, name, pi_username, role) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [email, hashPassword(geciciSifre || "", salt), salt, ad, (body.piUsername || "").toString() || null, dbRol]
    );
    userId = Number(res.id);
  }

  await calistir(
    "INSERT INTO admin_permissions (user_id, perms, updated_at) VALUES ($1, $2, to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')) ON CONFLICT(user_id) DO UPDATE SET perms = excluded.perms, updated_at = excluded.updated_at",
    [userId, JSON.stringify(gelenPerms)]
  );

  return NextResponse.json({
    ok: true,
    userId,
    ...(geciciSifre ? { geciciSifre } : {}),
  });
}
