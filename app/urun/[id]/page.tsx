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
  return generateSEO({
    title: product.name,
    description: product.description.slice(0, 160),
    path: `/urun/${id}/${toSlug(product.name)}`,
    image: product.images[0],
  });
}

export default function ProductDetailPage() {
  return <ProductDetailClient />;
}
