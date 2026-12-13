import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { CATALOG } from "@/app/urun/[id]/data";
import { getDb } from "@/lib/db";

const SITE_URL = "https://ucuzcubakkal.com";
// Bilgi sayfaları için sabit tarih (her istekte "şimdi" yazmak Google'da geçersiz sayılır)
const SABIT_TARIH = new Date("2026-12-01T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const suAn = new Date();
  const statikYollar: Array<{
    yol: string;
    oncelik: number;
    degisim: MetadataRoute.Sitemap[number]["changeFrequency"];
    tarih: Date;
  }> = [
    { yol: "", oncelik: 1, degisim: "daily", tarih: suAn },
    { yol: "/kategoriler", oncelik: 0.9, degisim: "daily", tarih: suAn },
    { yol: "/kampanyalar", oncelik: 0.9, degisim: "daily", tarih: suAn },
    { yol: "/kategori/tumu", oncelik: 0.8, degisim: "daily", tarih: suAn },
    { yol: "/fiyatini-soyle", oncelik: 0.8, degisim: "daily", tarih: suAn },
    { yol: "/takip", oncelik: 0.6, degisim: "daily", tarih: suAn },
    { yol: "/saticilar", oncelik: 0.7, degisim: "weekly", tarih: SABIT_TARIH },
    { yol: "/satici/1", oncelik: 0.6, degisim: "weekly", tarih: SABIT_TARIH },
    { yol: "/satici/2", oncelik: 0.6, degisim: "weekly", tarih: SABIT_TARIH },
    { yol: "/blog", oncelik: 0.6, degisim: "weekly", tarih: SABIT_TARIH },
    { yol: "/basvuru", oncelik: 0.6, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/hakkimizda", oncelik: 0.6, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/iletisim", oncelik: 0.5, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/yardim", oncelik: 0.7, degisim: "weekly", tarih: SABIT_TARIH },
    { yol: "/gizlilik", oncelik: 0.4, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/kullanim-kosullari", oncelik: 0.4, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/kvkk", oncelik: 0.4, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/anlasmazlik", oncelik: 0.4, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/hediye-karti", oncelik: 0.6, degisim: "weekly", tarih: SABIT_TARIH },
    { yol: "/puanlar", oncelik: 0.5, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/referans", oncelik: 0.5, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/iade", oncelik: 0.6, degisim: "weekly", tarih: SABIT_TARIH },
    { yol: "/pi-hakkinda", oncelik: 0.5, degisim: "monthly", tarih: SABIT_TARIH },
    { yol: "/toplu-siparis", oncelik: 0.5, degisim: "monthly", tarih: SABIT_TARIH },
  ];
  const yollar: MetadataRoute.Sitemap = statikYollar.map(({ yol, oncelik, degisim, tarih }) => ({
    url: `${SITE_URL}${yol}`,
    lastModified: tarih,
    changeFrequency: degisim,
    priority: oncelik,
  }));

  for (const kategori of CATEGORIES) {
    yollar.push({
      url: `${SITE_URL}/kategori/${kategori.slug}`,
      lastModified: suAn,
      changeFrequency: "daily",
      priority: 0.8,
    });
  }

  // Ürünler: katalog (demo) + veritabanı ürünleri (varsa)
  const urunIdleri = new Set<string>(Object.keys(CATALOG));
  try {
    const db = getDb();
    const satirlar = db.prepare("SELECT id FROM products").all() as Array<{ id: number | string }>;
    for (const s of satirlar) urunIdleri.add(String(s.id));
  } catch {
    /* DB yoksa katalog yeterli */
  }
  for (const urunId of urunIdleri) {
    yollar.push({
      url: `${SITE_URL}/urun/${urunId}`,
      lastModified: suAn,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  // Blog yazıları (app/blog veri setiyle uyumlu id aralığı)
  for (let id = 1; id <= 6; id++) {
    yollar.push({
      url: `${SITE_URL}/blog/${id}`,
      lastModified: SABIT_TARIH,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return yollar;
}
