import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Satıcı Başvurusu",
  description: "Ucuzcubakkal'da satıcı olun: Pi (π) ile ödemenizi emanet güvencesiyle alın, milyonlarca ürüne siz de katılın.",
  alternates: { canonical: "/basvuru" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
