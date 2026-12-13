import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni",
  description: "6698 sayılı KVKK kapsamında aydınlatma metni ve veri sahibi haklarınız.",
  alternates: { canonical: "/kvkk" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
