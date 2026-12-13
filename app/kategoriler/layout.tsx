import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Tüm Kategoriler",
  description: "Elektronikten modaya, ev yaşamından süpermarkete tüm kategoriler ve ürünler Ucuzcubakkal'da.",
  alternates: { canonical: "/kategoriler" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
