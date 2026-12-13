import type { MetadataRoute } from "next";

const SITE_URL = (process.env.SITE_URL || "https://ucuzcubakkal.com").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/panel", "/admin", "/api/", "/sepet", "/profil", "/giris", "/mesajlar", "/bildirimler", "/odeme", "/favoriler"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
