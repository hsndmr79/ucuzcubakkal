import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/panel", "/api/", "/sepet"],
      },
    ],
    sitemap: "https://ucuzcubakkal.com/sitemap.xml",
    host: "https://ucuzcubakkal.com",
  };
}
