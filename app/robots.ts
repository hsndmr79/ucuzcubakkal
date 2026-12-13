import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/panel", "/admin", "/api/", "/sepet", "/profil", "/giris", "/mesajlar", "/bildirimler", "/odeme", "/favoriler"],
      },
    ],
    sitemap: "https://ucuzcubakkal.com/sitemap.xml",
    host: "https://ucuzcubakkal.com",
  };
}
