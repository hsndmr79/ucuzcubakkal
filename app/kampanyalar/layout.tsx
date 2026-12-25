import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Kampanyalar ve Fırsatlar",
  description: "Ucuzcubakkal kampanyaları: 200π üzeri siparişlerde ücretsiz kargo.",
  alternates: { canonical: "/kampanyalar" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
