import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Kampanyalar ve Fırsatlar",
  description: "Ucuzcubakkal kampanyaları: flaş indirimler, kuponlar ve günlük fırsatlar Pi (π) ile.",
  alternates: { canonical: "/kampanyalar" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
