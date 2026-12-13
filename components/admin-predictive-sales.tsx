"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, Legend, ReferenceLine } from "recharts";
import { Sparkles, TrendingUp, TrendingDown, Minus } from "lucide-react";

const AY_ADLARI = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

function gunKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function gunEtiketi(d: Date): string {
  return `${d.getDate()} ${AY_ADLARI[d.getMonth()]}`;
}

export function AdminPredictiveSales({ orders = [] }: { orders?: Array<{ date: string; amount: number; status?: string }> }) {
  // Gerçek tahmin: son 14 günün günlük toplamlarından doğrusal trend + sonraki 7 gün projeksiyonu
  const { DATA, INSIGHTS, bugunEtiketi } = useMemo(() => {
    const gunluk: Array<{ etiket: string; toplam: number; adet: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = gunKey(d);
      const filt = orders.filter((o) => (o.date || "").startsWith(k) && o.status !== "iptal");
      gunluk.push({ etiket: gunEtiketi(d), toplam: filt.reduce((s, o) => s + (o.amount || 0), 0), adet: filt.length });
    }
    const n = gunluk.length;
    const mx = (n - 1) / 2;
    const my = gunluk.reduce((s, g) => s + g.toplam, 0) / n;
    let pay = 0;
    let payda = 0;
    gunluk.forEach((g, i) => {
      pay += (i - mx) * (g.toplam - my);
      payda += (i - mx) ** 2;
    });
    const egim = payda ? pay / payda : 0;
    const seri = gunluk.map((g) => ({
      gun: g.etiket,
      gercek: g.toplam as number | null,
      tahmin: null as number | null,
      alt: null as number | null,
      ust: null as number | null,
    }));
    for (let i = 1; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const t = Math.max(0, Math.round(my + egim * (n - 1 + i)));
      seri.push({ gun: gunEtiketi(d), gercek: null, tahmin: t, alt: Math.round(t * 0.85), ust: Math.round(t * 1.15) });
    }
    const ilk7 = gunluk.slice(0, 7).reduce((s, g) => s + g.toplam, 0);
    const son7 = gunluk.slice(7).reduce((s, g) => s + g.toplam, 0);
    const buyume = ilk7 > 0 ? Math.round(((son7 - ilk7) / ilk7) * 100) : 0;
    const tahminToplam = seri.slice(-7).reduce((s, p) => s + (p.tahmin || 0), 0);
    const ortAdet = Math.round(gunluk.reduce((s, g) => s + g.adet, 0) / n);
    return {
      DATA: seri,
      bugunEtiketi: gunluk[gunluk.length - 1]?.etiket ?? "",
      INSIGHTS: [
        { label: "Tahmin Edilen 7 Gün Geliri", value: `${tahminToplam.toLocaleString("tr-TR")} π`, trend: buyume >= 0 ? "up" : "down" },
        { label: "Ortalama Günlük Sipariş", value: `${ortAdet}`, trend: buyume >= 0 ? "up" : "down" },
        { label: "Büyüme Oranı (son 7g / önceki 7g)", value: `%${buyume}`, trend: buyume >= 0 ? "up" : "down" },
        { label: "Risk Seviyesi", value: ortAdet > 0 ? "Veri var" : "Veri yok", trend: "flat" },
      ],
    };
  }, [orders]);
  return (
    <Card className="border shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> Tahminsel Satis Analizi (AI)
            </CardTitle>
            <CardDescription className="text-xs">Gecmis veriye dayali onumuzdeki 14 gunluk satis tahmini</CardDescription>
          </div>
          <Badge className="bg-primary/10 text-primary text-xs">AI Destekli</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Insight kartlar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {INSIGHTS.map(i => (
            <div key={i.label} className="bg-muted/40 rounded-xl p-3">
              <p className="text-xs text-muted-foreground leading-relaxed">{i.label}</p>
              <div className="flex items-center gap-1.5 mt-1">
                <p className="text-base font-bold">{i.value}</p>
                {i.trend === "up"   && <TrendingUp   className="h-3.5 w-3.5 text-green-500" />}
                {i.trend === "down" && <TrendingDown  className="h-3.5 w-3.5 text-red-500"   />}
                {i.trend === "flat" && <Minus         className="h-3.5 w-3.5 text-amber-500" />}
              </div>
            </div>
          ))}
        </div>

        {/* Tahmin grafigi */}
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={DATA} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <XAxis dataKey="gun" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8 }}
                formatter={(v: any, name: string) => [v ? `${v} π` : "—", name === "gercek" ? "Gercek" : name === "tahmin" ? "Tahmin" : name === "alt" ? "Alt Sinir" : "Ust Sinir"]}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              <ReferenceLine x={bugunEtiketi} stroke="#94a3b8" strokeDasharray="4 2" label={{ value: "Bugun", fontSize: 10, fill: "#94a3b8" }} />
              <Bar  dataKey="gercek" name="Gercek Satis" fill="#3b82f6" opacity={0.8} radius={[3,3,0,0]} />
              <Line dataKey="tahmin" name="AI Tahmini"   stroke="#f97316" strokeWidth={2} strokeDasharray="5 3" dot={{ r: 3 }} connectNulls />
              <Line dataKey="ust"    name="Ust Sinir"    stroke="#cbd5e1" strokeWidth={1} dot={false} connectNulls />
              <Line dataKey="alt"    name="Alt Sinir"    stroke="#cbd5e1" strokeWidth={1} dot={false} connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <p className="text-xs text-muted-foreground">* Tahmin modeli son 14 günün sipariş verisinden doğrusal trend ile hesaplanmıştır.</p>
      </CardContent>
    </Card>
  );
}
