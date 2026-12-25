// İletişim formu, müşteri ve satıcı görüşleri veritabanına yazılır; yönetici panelinde okunur.
import { adminYetki, sorgu, tekil } from "@/lib/db";
import { sinirAsildi, istemciIp } from "@/lib/hiz-siniri";

export type ForumMessage = {
  id: string;
  from: "musteri" | "satici" | "iletisim";
  userName: string;
  email: string;
  subject: string;
  message: string;
  category: "oneri" | "sikayet" | "tesekkur" | "diger";
  createdAt: string;
  read: boolean;
};

const KAYNAKLAR = ["musteri", "satici", "iletisim"];
const KATEGORILER = ["oneri", "sikayet", "tesekkur", "diger"];

export async function POST(req: Request) {
  if (sinirAsildi(`gorus:${istemciIp(req)}`, 5, 60000)) {
    return Response.json({ success: false, error: "Çok fazla istek; biraz bekleyin" }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  const metin = (v: unknown, en: number) => (v ?? "").toString().trim().slice(0, en);
  const mesaj = metin(body.message, 2000);
  if (!mesaj) return Response.json({ success: false, error: "Mesaj gerekli" }, { status: 400 });
  try {
    const r: any = await tekil(
      "INSERT INTO gelen_mesajlar (kaynak, ad, eposta, konu, mesaj, kategori) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [
        KAYNAKLAR.includes(body.from) ? body.from : "musteri",
        metin(body.userName, 120) || "Anonim",
        metin(body.email, 200),
        metin(body.subject, 120),
        mesaj,
        KATEGORILER.includes(body.category) ? body.category : "diger",
      ]
    );
    return Response.json({ success: true, id: `FRM-${r.id}` }, { status: 201 });
  } catch (e) {
    console.error("[gorus] kaydedilemedi:", e);
    return Response.json({ success: false, error: "Mesaj kaydedilemedi" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  if (!(await adminYetki(req.headers.get("authorization") || undefined))) {
    return Response.json({ success: false, error: "Admin yetkisi gerekli" }, { status: 401 });
  }
  const rows = await sorgu("SELECT * FROM gelen_mesajlar ORDER BY id DESC LIMIT 500");
  return Response.json(
    rows.map((r: any) => ({
      id: `FRM-${r.id}`,
      from: r.kaynak,
      userName: r.ad,
      email: r.eposta,
      subject: r.konu,
      message: r.mesaj,
      category: r.kategori,
      createdAt: `${r.created_at.replace(" ", "T")}Z`,
      read: false,
    }))
  );
}
