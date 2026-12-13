import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Gizlilik Politikası",
  description: "Ucuzcubakkal gizlilik politikası: kişisel verilerin korunması ve işlenmesi hakkında bilgiler.",
  alternates: { canonical: "/gizlilik" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
