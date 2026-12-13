import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Kullanım Koşulları",
  description: "Ucuzcubakkal kullanım koşulları, üyelik şartları ve platform kuralları.",
  alternates: { canonical: "/kullanim-kosullari" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
