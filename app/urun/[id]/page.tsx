import type { Metadata } from "next";
import {
  generateProductSchema,
  generateBreadcrumbSchema,
  generateSEO,
  toSlug,
} from "@/lib/seo";
import { CATALOG } from "./data";
import ProductDetailClient from "./urun-client";

// ── SSR Metadata — Google botları bu fonksiyonu okur ────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = CATALOG[id] ?? CATALOG["1"];

  // Satıcının ürün için girdiği SEO ayarları (seo_title/seo_desc) öncelikli
  let baslik = product.name;
  let aciklama = product.description.slice(0, 160);
  let gorsel: string | undefined = product.images[0];
  if (/^\d+$/.test(id)) {
    try {
      const { tekil } = await import("@/lib/db");
      const row = (await tekil(
        "SELECT name, description, image, seo_title, seo_desc FROM products WHERE id = $1",
        [Number(id)]
      )) as any;
      if (row) {
        baslik =
          (row.seo_title ? String(row.seo_title).replace(/\s*[|—-]\s*Ucuzcubakkal\s*$/i, "").trim() : "") ||
          row.name ||
          baslik;
        aciklama = (row.seo_desc || row.description || aciklama).slice(0, 160);
        if (row.image) gorsel = row.image;
      }
    } catch {
      /* DB yoksa katalog metası */
    }
  }

  return generateSEO({
    title: baslik,
    description: aciklama,
    path: `/urun/${id}`,
    image: gorsel,
  });
}

export default function ProductDetailPage() {
  return <ProductDetailClient />;
}
