import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";

const SITE_URL = "https://ucuzcubakkal.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const suAn = new Date();
  const statikYollar = [
    "",
    "/kategoriler",
    "/saticilar",
    "/yardim",
    "/gizlilik",
    "/kullanim-kosullari",
    "/kvkk",
    "/iletisim",
  ];
  const yollar: MetadataRoute.Sitemap = statikYollar.map((yol) => ({
    url: `${SITE_URL}${yol}`,
    lastModified: suAn,
    changeFrequency: yol === "" ? "daily" : "weekly",
    priority: yol === "" ? 1 : 0.7,
  }));
  for (const kategori of CATEGORIES) {
    yollar.push({
      url: `${SITE_URL}/kategori/${kategori.slug}`,
      lastModified: suAn,
      changeFrequency: "daily",
      priority: 0.8,
    });
  }
  return yollar;
}
