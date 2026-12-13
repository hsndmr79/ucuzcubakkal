"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { BottomNav } from "@/components/bottom-nav";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tag, Clock, ShieldCheck, TrendingDown, CheckCircle2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  seedTalepler,
  teklifleriYukle,
  teklifleriKaydet,
  otomatikTeklifler,
  kalanYazi,
  TEKLIF_KATEGORILER,
  type Talep,
  type Teklif,
  type TeklifKabul,
} from "@/lib/teklifler";

// Fiyatını Söyle: üye bütçesini yazar, satıcılar Pi ile yarışarak teklif verir.
// Üye en ucuz teklifi kabul edince sipariş oluşur; tutar Güvenli Emanet'e alınır.
// Veriler lib/teklifler.ts üzerinden satıcı paneliyle paylaşılır (aynı kayıt).

export default function FiyatiniSoylePage() {
  const [talepler, setTalepler] = useState<Talep[]>(() => seedTalepler());
  const [kabul, setKabul] = useState<Record<string, TeklifKabul>>({});
  const [yuklendi, setYuklendi] = useState(false);
  const [simdi, setSimdi] = useState(() => Date.now());
  const [filtre, setFiltre] = useState("Tümü");
  const [urun, setUrun] = useState("");
  const [kategori, setKategori] = useState("Elektronik");
  const [butce, setButce] = useState("");
  const [sure, setSure] = useState("72");
  const [hata, setHata] = useState("");

  useEffect(() => {
    const v = teklifleriYukle();
    setTalepler(v.talepler);
    setKabul(v.kabul);
    setYuklendi(true);
  }, []);

  useEffect(() => {
    if (!yuklendi) return;
    teklifleriKaydet(talepler, kabul);
  }, [talepler, kabul, yuklendi]);

  // Canlı geri sayım: her saniye güncelle
  useEffect(() => {
    const iv = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);

  const gorunen = filtre === "Tümü" ? talepler : talepler.filter((t) => t.kategori === filtre);

  const talepOlustur = (e: React.FormEvent) => {
    e.preventDefault();
    const b = parseInt(butce, 10);
    if (!urun.trim()) {
      setHata("Ürün adını yazmalısın; satıcılar ne aradığını bilsin.");
      return;
    }
    if (!b || b <= 0) {
      setHata("Bütçeni π olarak yazmalısın (örn. 450).");
      return;
    }
    setHata("");
    const yeni: Talep = {
      id: `talep-${Date.now()}`,
      urun: urun.trim(),
      kategori,
      butce: b,
      alici: "Sen",
      bitisAt: Date.now() + parseInt(sure, 10) * 3600000,
      teklifler: otomatikTeklifler(b, kategori),
    };
    setTalepler((p) => [yeni, ...p]);
    setFiltre("Tümü");
    setUrun("");
    setButce("");
  };

  const kabulEt = (talepId: string, teklif: Teklif) => {
    setKabul((p) => ({
      ...p,
      [talepId]: {
        satici: teklif.satici,
        fiyat: teklif.fiyat,
        siparisNo: `UB-${Math.floor(1000 + Math.random() * 9000)}`,
      },
    }));
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Fiyatını Söyle" showBack={false} />

      <main className="px-4 py-4 space-y-4 max-w-3xl mx-auto">
        {/* Hero */}
        <section className="pi-gradient text-white rounded-3xl px-5 py-6">
          <div className="flex items-center gap-2">
            <Tag className="h-6 w-6 text-[#FDBA42]" />
            <h1 className="font-black text-2xl leading-tight">Fiyatını Sen Söyle</h1>
          </div>
          <p className="text-sm text-white/85 leading-relaxed mt-2">
            Ürünü ve bütçeni yaz, satıcılar senin için yarışsın. En ucuz teklifi kabul et; paran{" "}
            <span className="font-bold text-white">Güvenli Emanet</span>&apos;te güvende bekler, ödemen Pi (π) ile yapılır.
          </p>
          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
            {[
              { no: "1", metin: "Bütçeni yaz" },
              { no: "2", metin: "Satıcılar yarışsın" },
              { no: "3", metin: "En ucuzu kabul et" },
            ].map((adim) => (
              <div key={adim.no} className="bg-white/10 rounded-2xl px-2 py-2.5">
                <p className="font-black text-[#FDBA42]">{adim.no}</p>
                <p className="text-[11px] leading-tight mt-0.5">{adim.metin}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Talep formu */}
        <section className="bg-card border border-border rounded-3xl p-4">
          <h2 className="font-black text-base">Teklif Talebi Oluştur</h2>
          <form onSubmit={talepOlustur} className="mt-3 space-y-3">
            <div>
              <label htmlFor="urun" className="text-xs font-bold text-muted-foreground">Ürün adı</label>
              <Input id="urun" value={urun} onChange={(e) => setUrun(e.target.value)} placeholder="örn. Kablosuz kulaklık, 42 numara spor ayakkabı…" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="kategori" className="text-xs font-bold text-muted-foreground">Kategori</label>
                <select
                  id="kategori"
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  {TEKLIF_KATEGORILER.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sure" className="text-xs font-bold text-muted-foreground">Teklif süresi</label>
                <select
                  id="sure"
                  value={sure}
                  onChange={(e) => setSure(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="24">24 saat</option>
                  <option value="72">3 gün</option>
                  <option value="168">7 gün</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="butce" className="text-xs font-bold text-muted-foreground">Bütçen (π)</label>
              <Input id="butce" type="number" min={1} value={butce} onChange={(e) => setButce(e.target.value)} placeholder="örn. 450" className="mt-1" />
            </div>
            {hata && <p className="text-xs font-bold text-red-500">{hata}</p>}
            <Button type="submit" className="w-full pi-gradient text-white font-black h-11">
              Teklif Talebi Oluştur
            </Button>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 leading-snug">
              <ShieldCheck className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
              Teklifi kabul edince sipariş oluşur; tutar Güvenli Emanet&apos;e alınır ve teslim onayına kadar satıcıya aktarılmaz.
            </p>
          </form>
        </section>

        {/* Kategori filtreleri */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {["Tümü", ...TEKLIF_KATEGORILER].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFiltre(k)}
              className={cn(
                "text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap transition active:scale-95",
                filtre === k ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
              )}
            >
              {k}
            </button>
          ))}
        </div>

        {/* Talepler */}
        <section className="space-y-3">
          {gorunen.length === 0 && (
            <div className="text-center py-12 text-sm text-muted-foreground">
              <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-30" />
              Bu kategoride açık talep yok. İlk teklifi sen ver!
            </div>
          )}
          {gorunen.map((t) => {
            const enIyi = t.teklifler.length ? Math.min(...t.teklifler.map((x) => x.fiyat)) : null;
            const kabulEdildi = kabul[t.id];
            const doldu = t.bitisAt <= simdi;
            return (
              <article key={t.id} className="bg-card border border-border rounded-3xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm leading-snug">{t.urun}</h3>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {t.alici} · {t.kategori} ·{" "}
                      <Clock className={cn("h-3 w-3 inline -mt-0.5", doldu && "text-red-500")} />{" "}
                      <span className={cn("font-semibold tabular-nums", doldu && "text-red-500")}>{kalanYazi(t.bitisAt, simdi)}</span>
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Bütçe</p>
                    <p className="font-black text-lg text-primary leading-none">{t.butce}π</p>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  {t.teklifler.map((tk) => {
                    const ucuzMu = tk.fiyat < t.butce;
                    const enIyiMi = enIyi !== null && tk.fiyat === enIyi;
                    return (
                      <div
                        key={tk.satici + tk.fiyat}
                        className={cn(
                          "flex items-center gap-2.5 rounded-2xl border p-3",
                          enIyiMi && !kabulEdildi ? "border-green-500 bg-green-500/5" : "border-border"
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold leading-tight flex flex-wrap items-center gap-1.5">
                            {tk.satici}
                            {enIyiMi && !kabulEdildi && (
                              <span className="rounded-full bg-green-600 text-white px-1.5 py-0.5 text-[9px] font-black">EN İYİ TEKLİF</span>
                            )}
                            {ucuzMu && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-green-600">
                                <TrendingDown className="h-3 w-3" /> bütçeden {t.butce - tk.fiyat}π ucuz
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">{tk.mesaj}</p>
                        </div>
                        <p className="font-black text-base flex-shrink-0">{tk.fiyat}π</p>
                        {!kabulEdildi && (
                          <Button size="sm" className="flex-shrink-0 h-9 text-xs font-black" disabled={doldu} onClick={() => kabulEt(t.id, tk)}>
                            {doldu ? "Süre Doldu" : "Kabul Et"}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {kabulEdildi && (
                  <div className="mt-3 rounded-2xl bg-green-600/10 border border-green-600/30 p-3 flex gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                    <p className="text-xs leading-relaxed text-foreground/85">
                      <span className="font-black">Siparişin oluşturuldu!</span> {kabulEdildi.siparisNo} — {kabulEdildi.satici} ile{" "}
                      {kabulEdildi.fiyat}π üzerinden anlaşıldı. Tutar Güvenli Emanet&apos;e alınacak; ödemeyi Pi Browser üzerinden
                      tamamlayıp siparişini başlatabilirsin.
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
