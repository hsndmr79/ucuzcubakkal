import type { Metadata } from "next";
import {
  generateSEO,
  generateCategorySchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { CATEGORY_MAP } from "./data";
import CategoryClient from "./kategori-client";

// ── SSR Metadata ─────────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORY_MAP[slug] ?? CATEGORY_MAP["tumu"];
  return generateSEO({
    title: cat.name,
    description: cat.description,
    path: `/kategori/${slug}`,
  });
}

export default function CategoryPage() {
  return <CategoryClient />;
}
