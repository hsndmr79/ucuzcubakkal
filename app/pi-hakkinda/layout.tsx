import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Pi (π) Hakkında",
  description: "Pi Network nedir, π ile Ucuzcubakkal'da nasıl güvenli alışveriş yapılır? Web3 ve Pi ekosistemi rehberi.",
  alternates: { canonical: "/pi-hakkinda" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
