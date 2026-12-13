import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Toplu Sipariş",
  description: "Kurumsal ve toplu alımlarda özel Pi (π) fiyatları ve Güvenli Emanet güvencesi.",
  alternates: { canonical: "/toplu-siparis" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
