import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Hediye Kartı",
  description: "Pi (π) bakiyeli Ucuzcubakkal hediye kartı ile sevdiklerinize dilediği ürünü hediye edin.",
  alternates: { canonical: "/hediye-karti" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
