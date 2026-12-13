import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Ucuzcubakkal iletişim bilgileri: müşteri desteği, iş ortaklığı ve basın başvuruları.",
  alternates: { canonical: "/iletisim" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
