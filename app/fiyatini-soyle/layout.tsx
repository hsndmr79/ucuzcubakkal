import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Fiyatını Söyle",
  description: "Bütçeni yaz, satıcılar yarışsın. Ters açık artırma ile en ucuz teklifi Pi (π) ile al, Güvenli Emanet'le öde.",
  alternates: { canonical: "/fiyatini-soyle" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
