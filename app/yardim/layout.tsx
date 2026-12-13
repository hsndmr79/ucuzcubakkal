import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Yardım Merkezi",
  description: "Sipariş, kargo, iade ve Pi (π) ödemeleri hakkında sık sorulan sorular ve destek kanalları.",
  alternates: { canonical: "/yardim" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
