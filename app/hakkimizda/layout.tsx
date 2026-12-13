import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Ucuzcubakkal nedir? Pi (π) ile güvenli alışverişin pazaryerinin hikâyesi, vizyonu ve değerleri.",
  alternates: { canonical: "/hakkimizda" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
