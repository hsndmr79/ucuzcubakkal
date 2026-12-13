import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { CATALOG } from "@/app/urun/[id]/data";

const SITE_URL = "https://ucuzcubakkal.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const suAn = new Date();
  const statikYollar: Array<{ yol: string; oncelik: number; degisim: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
    { yol: "", oncelik: 1, degisim: "daily" },
    { yol: "/kategoriler", oncelik: 0.9, degisim: "daily" },
    { yol: "/kampanyalar", oncelik: 0.9, degisim: "daily" },
    { yol: "/kategori/tumu", oncelik: 0.8, degisim: "daily" },
    { yol: "/saticilar", oncelik: 0.7, degisim: "weekly" },
    { yol: "/satici/1", oncelik: 0.6, degisim: "weekly" },
    { yol: "/satici/2", oncelik: 0.6, degisim: "weekly" },
    { yol: "/fiyatini-soyle", oncelik: 0.8, degisim: "daily" },
    { yol: "/blog", oncelik: 0.6, degisim: "weekly" },
    { yol: "/basvuru", oncelik: 0.6, degisim: "monthly" },
    { yol: "/hakkimizda", oncelik: 0.6, degisim: "monthly" },
    { yol: "/iletisim", oncelik: 0.5, degisim: "monthly" },
    { yol: "/yardim", oncelik: 0.7, degisim: "weekly" },
    { yol: "/gizlilik", oncelik: 0.4, degisim: "monthly" },
    { yol: "/kullanim-kosullari", oncelik: 0.4, degisim: "monthly" },
    { yol: "/kvkk", oncelik: 0.4, degisim: "monthly" },
    { yol: "/anlasmazlik", oncelik: 0.4, degisim: "monthly" },
    { yol: "/hediye-karti", oncelik: 0.6, degisim: "weekly" },
    { yol: "/puanlar", oncelik: 0.5, degisim: "weekly" },
    { yol: "/referans", oncelik: 0.5, degisim: "weekly" },
    { yol: "/takip", oncelik: 0.6, degisim: "daily" },
    { yol: "/iade", oncelik: 0.6, degisim: "weekly" },
    { yol: "/pi-hakkinda", oncelik: 0.5, degisim: "monthly" },
    { yol: "/toplu-siparis", oncelik: 0.5, degisim: "monthly" },
  ];
  const yollar: MetadataRoute.Sitemap = statikYollar.map(({ yol, oncelik, degisim }) => ({
    url: `${SITE_URL}${yol}`,
    lastModified: suAn,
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
  for (const urunId of Object.keys(CATALOG)) {
    yollar.push({
      url: `${SITE_URL}/urun/${urunId}`,
      lastModified: suAn,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  return yollar;
}
