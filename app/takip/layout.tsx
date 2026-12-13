import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Sipariş Takip",
  description: "Sipariş numaranızla kargo ve teslim durumunuzu anında sorgulayın.",
  alternates: { canonical: "/takip" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
