import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Arkadaşını Getir",
  description:
    "Ucuzcubakkal'ı arkadaşlarınla paylaş; özel davet linkinle onları alışverişe çağır.",
  openGraph: {
    title: "Arkadaşını Getir | Ucuzcubakkal",
    description: "Davet linkinizi paylaşın, arkadaşlarınız Ucuzcubakkal'a katılsın.",
  },
};

export default function ReferansLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
