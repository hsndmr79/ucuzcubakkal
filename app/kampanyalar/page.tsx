"use client";

import Link from "next/link";
import { Truck } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { KARGO_BEDAVA_SINIRI, KARGO_UCRETI } from "@/lib/kargo";

// Yalnızca gerçekten uygulanan kampanyalar burada durur.
export default function KampanyalarPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header showBack title="Kampanyalar" />

      <div className="bg-primary text-primary-foreground py-10 text-center px-4">
        <h1 className="font-serif text-2xl md:text-3xl font-bold">Kampanyalar</h1>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="border-border">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-primary/10 text-primary p-2.5 rounded-full flex-shrink-0">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-lg">Ücretsiz Kargo</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {KARGO_BEDAVA_SINIRI}π üzeri siparişlerde kargo ücretsizdir. Diğer siparişlerde kargo{" "}
                  {KARGO_UCRETI}π. İndirim sepette kendiliğinden uygulanır, kod gerekmez.
                </p>
              </div>
            </div>
            <Link href="/kategori/tumu" className="block">
              <Button className="w-full">Ürünleri Gör</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
