import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Satıcılar",
  description: "Ucuzcubakkal'da satış yapan doğrulanmış satıcıları keşfedin, puanları ve ürünleri inceleyin.",
  alternates: { canonical: "/saticilar" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
