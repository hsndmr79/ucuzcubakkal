import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Blog",
  description: "Alışveriş rehberleri, Pi (π) ekosistemi ve pazaryeri dünyasından yazılar.",
  alternates: { canonical: "/blog" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
