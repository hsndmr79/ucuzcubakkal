import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Anlaşmazlık Çözümü",
  description: "Sipariş ve Güvenli Emanet anlaşmazlıklarında başvuru ve çözüm süreci adımları.",
  alternates: { canonical: "/anlasmazlik" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
