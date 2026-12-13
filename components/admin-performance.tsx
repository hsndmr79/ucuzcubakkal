"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Gauge, Server, Zap, AlertTriangle, CheckCircle2, RefreshCw,
  Activity, Globe, Clock, WifiOff,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Olcum = { label: string; value: number; unit: string; status: "good" | "warn" | "error"; benchmark: number };

const STATUS_COLOR = {
  good:   "text-green-600",
  warn:   "text-orange-500",
  error:  "text-destructive",
};

export function AdminPerformance() {
  const { toast } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [metrikler, setMetrikler] = useState<Olcum[]>([]);
  const [saglik, setSaglik] = useState<any>(null);

  // Gerçek ölçümler: sayfa yükleme süresi (navigation timing), API yanıt süreleri, en yavaş görsel
  const olc = async () => {
    const list: Olcum[] = [];
    try {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const yuklemeMs = nav ? Math.round(nav.loadEventEnd - nav.startTime) : 0;
      if (yuklemeMs > 0) {
        list.push({ label: "Sayfa Yükleme", value: +(yuklemeMs / 1000).toFixed(2), unit: "sn", benchmark: 3, status: yuklemeMs > 3000 ? "warn" : "good" });
      }
    } catch {}
    try {
      const t0 = performance.now();
      const r = await fetch("/api/db/health");
      const ms = Math.round(performance.now() - t0);
      const j = await r.json().catch(() => null);
      setSaglik(j);
      list.push({ label: "API Yanıt Süresi (health)", value: ms, unit: "ms", benchmark: 500, status: ms > 500 ? "warn" : "good" });
    } catch {}
    try {
      const t0 = performance.now();
      await fetch("/api/db/urunler");
      const ms = Math.round(performance.now() - t0);
      list.push({ label: "Ürün Listesi Yanıtı", value: ms, unit: "ms", benchmark: 500, status: ms > 500 ? "warn" : "good" });
    } catch {}
    try {
      const res = (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter((e) => e.initiatorType === "img");
      if (res.length) {
        const enYavas = Math.max(...res.map((e) => e.duration));
        list.push({ label: "En Yavaş Görsel", value: +(enYavas / 1000).toFixed(2), unit: "sn", benchmark: 2, status: enYavas > 2000 ? "warn" : "good" });
      }
    } catch {}
    setMetrikler(list);
  };

  useEffect(() => {
    olc();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = () => {
    setRefreshing(true);
    olc()
      .finally(() => setRefreshing(false));
    toast({ title: "Metrikler yeniden ölçüldü" });
  };

  const overallScore = metrikler.length
    ? Math.round(metrikler.filter((m) => m.status === "good").length / metrikler.length * 100)
    : 0;

  const sureMetni = (() => {
    const sn = Number(saglik?.sureSn) || 0;
    if (!sn) return "—";
    const sa = Math.floor(sn / 3600);
    const dk = Math.floor((sn % 3600) / 60);
    return sa > 0 ? `${sa}sa ${dk}dk` : `${dk}dk`;
  })();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            Performans İzleme Paneli
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Gerçek zamanlı sistem metrikleri</p>
        </div>
        <Button size="sm" variant="outline" onClick={refresh} className="gap-2 h-8">
          <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
          Yenile
        </Button>
      </div>

      {/* Özet istatistikler */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Server,  label: "Çalışma Süresi",   value: sureMetni,                 color: "text-green-600" },
          { icon: Zap,     label: "Kayıtlı Kullanıcı", value: saglik ? saglik.kullanicilar.toLocaleString("tr-TR") : "—", color: "text-primary" },
          { icon: Globe,   label: "Toplam Ürün",      value: saglik ? saglik.urunler.toLocaleString("tr-TR") : "—",     color: "text-blue-600" },
        ].map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
            <CardContent className="pt-3 pb-3 text-center">
              <Icon className={cn("h-5 w-5 mx-auto mb-1", color)} />
              <p className={cn("text-lg font-black", color)}>{value}</p>
              <p className="text-[10px] text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sağlık skoru */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold">Sistem Sağlığı</p>
            <span className={cn("text-sm font-bold", overallScore >= 80 ? "text-green-600" : "text-orange-500")}>
              {overallScore}%
            </span>
          </div>
          <Progress value={overallScore} className="h-2" />
        </CardContent>
      </Card>

      {/* Metrik listesi */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">SAYFA / API METRİKLERİ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {metrikler.length === 0 && <p className="text-xs text-muted-foreground">Metrikler ölçülüyor…</p>}
          {metrikler.map((m) => (
            <div key={m.label} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                {m.status === "good"
                  ? <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                  : <AlertTriangle className="h-4 w-4 text-orange-500 flex-shrink-0" />
                }
                <p className="text-xs truncate">{m.label}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="w-24 hidden sm:block">
                  <Progress
                    value={Math.min((m.value / m.benchmark) * 100, 100)}
                    className="h-1.5"
                  />
                </div>
                <span className={cn("text-xs font-bold tabular-nums", STATUS_COLOR[m.status as keyof typeof STATUS_COLOR])}>
                  {m.value}{m.unit}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Sistem durumu */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <WifiOff className="h-3.5 w-3.5" /> SİSTEM DURUMU
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          {saglik ? (
            <>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> Veritabanı bağlantısı</span>
                <Badge className="text-[10px] border-0 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Bağlı</Badge>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Kayıtlı kullanıcı / ürün / sipariş</span>
                <span className="font-mono">{saglik.kullanicilar} / {saglik.urunler} / {saglik.siparisler}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">Hata günlüğü sunucu tarafında tutulur; sağlık ucu her yenilemede durumu doğrular.</p>
            </>
          ) : (
            <p className="text-muted-foreground">Sağlık bilgisi alınamadı — sunucu yanıtı bekleniyor.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
