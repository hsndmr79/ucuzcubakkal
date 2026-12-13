"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { UYE_KARGODA_SAYI, UYE_FAVORILER, UYE_FIYAT_GECMISI, UYE_HATIRLATICILAR, hatirlaticiKalanMetni, uyeGunlukOzet, uyeUyariSayisi } from "@/lib/uye-araclar";
import { Loader2, Send, X, Sparkles, Mic, Volume2, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";

// Üye Umay'ı: giriş yapmış üyeye tüm sayfalarda sağ altta sabit görünür (satıcı paneli/yönetim hariç).
// Logo tüm asistanlarda aynıdır (profil fotoğrafı). Görevi üyeye özeldir:
// sipariş, kargo, iade/iptal, favori, adres, puan ve kupon konuları.
// Satıcı Umay'ı (components/ai-floating.tsx) yalnızca /panel'de görünür ve ayrı görev yapar.

function UmayLogo({ konusuyor = false }: { konusuyor?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="relative"
      style={{ width: 76, height: 76, animation: `robotFloat ${konusuyor ? 1.1 : 2.4}s ease-in-out infinite` }}
    >
      <img
        src="/asistan-profil.jpg"
        alt=""
        className="h-full w-full rounded-full object-cover shadow-2xl ring-2 ring-white/70"
      />
      <div
        className="absolute left-1/2 -bottom-1 h-2 w-10 rounded-full bg-purple-950/30 blur-[3px]"
        style={{ animation: `robotShadow ${konusuyor ? 1.1 : 2.4}s ease-in-out infinite` }}
      />
    </div>
  );
}

function getMessageText(parts: { type: string; text?: string }[]): string {
  return parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

// Son 30 günlük fiyat seyri için küçük grafik
function FiyatSparkline({ seri }: { seri: number[] }) {
  const max = Math.max(...seri);
  const min = Math.min(...seri);
  const aralik = max - min || 1;
  const pts = seri
    .map((v, i) => `${((i / Math.max(1, seri.length - 1)) * 100).toFixed(1)},${(22 - ((v - min) / aralik) * 18).toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 24" className="w-full h-6" aria-hidden="true">
      <polyline points={pts} fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UyeFloating() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [dinleniyor, setDinleniyor] = useState(false);
  const [sesliOku, setSesliOku] = useState(false);
  const [adaylar, setAdaylar] = useState<any[] | null>(null);
  const [analizYukleniyor, setAnalizYukleniyor] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const oncekiLoadingRef = useRef(false);
  const { totalItems } = useCart();
  const uyariToplam = UYE_KARGODA_SAYI + uyeUyariSayisi();

  const quickQuestions = [
    "Kargomu adım adım sesli anlat",
    "ORD-001 ne zaman elimde olur?",
    "Sepet kuponum var mı?",
    "Bakır Tabağın fiyat geçmişi nasıl?",
    "ORD-002 için hazır yorum öner",
    "Yarın 20:00'de kargomu hatırlat",
    "Bu hafta ne kadar harcadım?",
    "Hediye önerir misin 200π bütçeyle",
    "Bakır Tabak fiyatı genelde hangi tarihte düşüyor?",
    "Ekmek süt yumurta için liste yap",
  ];

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/musteri-ai" }),
  });
  const isLoading = status === "streaming" || status === "submitted";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, open]);

  // Alt menüdeki Umay düğmesi bu olayla paneli açar
  useEffect(() => {
    const ac = () => setOpen(true);
    window.addEventListener("umay-ac", ac);
    return () => window.removeEventListener("umay-ac", ac);
  }, []);

  const konus = (metin: string) => {
    if (!metin || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(metin.slice(0, 900));
    u.lang = "tr-TR";
    window.speechSynthesis.speak(u);
  };

  // Sesli okuma açıksa her cevap bitince sesli oku
  useEffect(() => {
    if (oncekiLoadingRef.current && !isLoading && sesliOku) {
      const son = [...messages].reverse().find((m) => m.role === "assistant");
      if (son) konus(getMessageText(son.parts));
    }
    oncekiLoadingRef.current = isLoading;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, sesliOku, messages]);

  const saticiAlani = pathname?.startsWith("/panel") || pathname?.startsWith("/admin");
  if (saticiAlani || !user) return null;

  const handleSend = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || isLoading) return;
    setInput("");
    sendMessage(
      { text },
      {
        body: {
          userName: user?.name || user?.piUsername,
          sellerName: user?.name || user?.piUsername,
        },
      }
    );
  };

  const sesliSor = () => {
    const w: any = window as any;
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return;
    const rec = new Rec();
    rec.lang = "tr-TR";
    rec.interimResults = false;
    rec.onstart = () => setDinleniyor(true);
    rec.onend = () => setDinleniyor(false);
    rec.onerror = () => setDinleniyor(false);
    rec.onresult = (e: any) => {
      const metin = e?.results?.[0]?.[0]?.transcript || "";
      if (metin.trim()) handleSend(metin);
    };
    try { rec.start(); } catch { setDinleniyor(false); }
  };

  const cevabiDinle = () => {
    const son = [...messages].reverse().find((m) => m.role === "assistant");
    if (son) konus(getMessageText(son.parts));
  };

  // Ürün fotoğrafı yükle → aynı ürünü satanları bul (en ucuz satıcı + favorinden ucuz mu)
  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setAnalizYukleniyor(true);
    setAdaylar(null);
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error("gorsel"));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 48;
      canvas.height = 48;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.drawImage(img, 0, 0, 48, 48);
      const data = ctx.getImageData(0, 0, 48, 48).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < data.length; i += 16) {
        r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
      }
      URL.revokeObjectURL(url);
      const avg = { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) };
      const resp = await fetch("/api/rakip-analiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avgColor: avg, fileName: file.name }),
      });
      const d = await resp.json();
      if (d.ok && Array.isArray(d.candidates)) setAdaylar(d.candidates);
    } catch {
      setAdaylar([]);
    } finally {
      setAnalizYukleniyor(false);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed right-4 bottom-24 md:bottom-28 z-50 w-[calc(100vw-2rem)] max-w-sm h-[min(560px,72vh)] bg-card border border-border rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
          <div className="pi-gradient text-white px-4 py-3 flex items-center gap-3 flex-shrink-0">
            <div className="flex h-11 w-11 items-center justify-center overflow-visible">
              <div className="origin-center scale-[0.58]">
                <UmayLogo konusuyor={isLoading} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-sm leading-tight">Umay</p>
              <p className="text-[11px] text-white/80 leading-tight">
                Sipariş · Kargo · İade · Puanlar
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSesliOku((v) => !v)}
              title="Cevapları sesli oku"
              className={`text-[10px] font-black px-2 py-1 rounded-full transition flex-shrink-0 ${sesliOku ? "bg-white text-primary" : "text-white/85 border border-white/30"}`}
            >
              Sesli Oku {sesliOku ? "Açık" : "Kapalı"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Umay'ı kapat"
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-0">
            {messages.length === 0 && (
              <div className="text-center pt-6 px-2">
                <p className="text-sm font-bold">Merhaba{user ? ` ${user.name || user.piUsername}` : ""}! Ben Umay.</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Sipariş takibi, kargo, iade ve iptal, favoriler, adresler, puanlar ve kuponlar hakkında sorabilirsin.
                </p>
                <div className="mt-3 text-left rounded-xl bg-primary/5 border border-primary/10 p-3 space-y-1">
                  <p className="text-[11px] font-black text-primary">BUGÜN SENİN İÇİN:</p>
                  {uyeGunlukOzet().map((satir) => (
                    <p key={satir} className="text-[11px] text-foreground/80 leading-snug">• {satir}</p>
                  ))}
                  {totalItems > 0 && (
                    <p className="text-[11px] text-foreground/80 leading-snug">• Sepetinde {totalItems} ürün var</p>
                  )}
                  {UYE_FIYAT_GECMISI["Geleneksel Bakır Tabak"] && (
                    <div className="pt-1">
                      <p className="text-[11px] text-foreground/80 leading-snug">
                        • Geleneksel Bakır Tabak — son 30 gün: 210π → 180π
                      </p>
                      <FiyatSparkline seri={UYE_FIYAT_GECMISI["Geleneksel Bakır Tabak"]} />
                    </div>
                  )}
                  {UYE_HATIRLATICILAR[0] && (
                    <p className="text-[11px] text-foreground/80 leading-snug">
                      • Hatırlatıcın: {UYE_HATIRLATICILAR[0].etiket} — {UYE_HATIRLATICILAR[0].metin} ({hatirlaticiKalanMetni(UYE_HATIRLATICILAR[0].hedefISO)})
                    </p>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
                  {quickQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="text-[11px] font-bold bg-primary/10 text-primary px-2.5 py-1.5 rounded-full hover:bg-primary/20 active:scale-95 transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => {
              const metin = getMessageText(m.parts);
              const iadeOnayi = m.role === "assistant" && metin.includes("İade başlatmadan önce");
              const iadeTakip = m.role === "assistant" && metin.includes("İade takibi —");
              const yorumOnayi = m.role === "assistant" && metin.includes("hazır yorum taslağım");
              return (
                <div key={m.id} className={cn("flex flex-col", m.role === "user" ? "items-end" : "items-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3 py-2 text-[13px] leading-relaxed whitespace-pre-wrap",
                      m.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-muted text-foreground rounded-bl-sm"
                    )}
                  >
                    {m.role === "assistant" && (
                      <Sparkles className="h-3.5 w-3.5 text-primary inline-block mr-1 -mt-0.5" />
                    )}
                    {metin}
                  </div>
                  {m.role === "assistant" && (
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => konus(metin)}
                        title="Bu cevabı sesli dinle (sesli kargo takibi)"
                        className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-1 rounded-full active:scale-95 transition flex items-center gap-1"
                      >
                        <Volume2 className="h-3 w-3" /> Dinle
                      </button>
                      {iadeOnayi && (
                        <button
                          type="button"
                          onClick={() => {
                            fetch("/api/db/iadeler", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                orderId: null,
                                productName: "Seramik Vazo - Turkuaz",
                                customerName: user?.name || user?.piUsername || "Üye",
                                amount: 104,
                                reason: "Umay tek dokunuş iade",
                              }),
                            }).catch(() => {});
                            handleSend("Evet, ORD-002 için iade başlatıyorum, onaylıyorum");
                          }}
                          className="text-[10px] font-black bg-red-500 text-white px-2 py-1 rounded-full active:scale-95 transition"
                        >
                          İadeyi Başlat (ORD-002)
                        </button>
                      )}
                      {yorumOnayi && (
                        <button
                          type="button"
                          onClick={() => handleSend("Evet, yorumu kaydet, onaylıyorum")}
                          className="text-[10px] font-black bg-green-600 text-white px-2 py-1 rounded-full active:scale-95 transition"
                        >
                          Yorumu Kaydet (+20 puan)
                        </button>
                      )}
                      {iadeTakip && (
                        <button
                          type="button"
                          onClick={() => handleSend("Ürünü gönderdim")}
                          className="text-[10px] font-black bg-orange-500 text-white px-2 py-1 rounded-full active:scale-95 transition"
                        >
                          Ürünü Gönderdim
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-2xl rounded-bl-sm px-3 py-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {analizYukleniyor && (
            <div className="px-3 pt-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" /> Fotoğraf inceleniyor, aynı ürün aranıyor…
            </div>
          )}
          {adaylar && adaylar.length > 0 && (
            <div className="px-3 pt-2">
              <p className="text-[11px] font-black text-muted-foreground mb-1.5">FOTOĞRAFINA BENZEYEN ÜRÜNLER:</p>
              <div className="space-y-1.5">
                {adaylar.map((a: any) => {
                  const fav = UYE_FAVORILER.find((f) => f.id === a.id);
                  const ucuzMu = fav && a.enUcuz.fiyat < fav.fiyat;
                  return (
                    <div key={a.id} className="flex items-center gap-2.5 rounded-xl border border-border bg-background p-2">
                      <img src={a.img} alt={a.urun} className="h-10 w-10 rounded-lg object-cover flex-shrink-0" />
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-bold truncate">{a.urun}</span>
                        <span className="block text-[11px] text-muted-foreground">
                          {a.satıcılar.length} satıcı · en ucuz {a.enUcuz.fiyat}π ({a.enUcuz.magaza})
                        </span>
                      </span>
                      {ucuzMu && (
                        <span className="rounded-full bg-green-500 text-white px-1.5 py-0.5 text-[9px] font-black flex-shrink-0">
                          Favorinden {fav.fiyat - a.enUcuz.fiyat}π ucuz
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {adaylar && adaylar.length === 0 && (
            <p className="px-3 pt-2 text-[11px] font-semibold text-muted-foreground">Fotoğrafına benzeyen ürün bulamadım; farklı açıdan tekrar dene.</p>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="border-t border-border p-2.5 flex gap-2 flex-shrink-0"
          >
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Ürün fotoğrafı yükle"
              title="Ürün fotoğrafı yükle — aynı ürünü kimler satıyor bulalım"
              className="rounded-xl border border-input bg-background px-2.5 flex items-center justify-center text-primary active:scale-95 transition flex-shrink-0"
            >
              <ImagePlus className="h-5 w-5" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={sesliSor}
              aria-label="Sesli sor"
              title="Mikrofondan sor"
              className={`rounded-xl border px-2.5 flex items-center justify-center active:scale-95 transition flex-shrink-0 ${dinleniyor ? "bg-red-500 text-white border-red-500" : "border-input bg-background text-primary"}`}
            >
              <Mic className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={cevabiDinle}
              aria-label="Son cevabı dinle"
              title="Son cevabı sesli dinle"
              className="rounded-xl border border-input bg-background px-2.5 flex items-center justify-center text-primary active:scale-95 transition flex-shrink-0"
            >
              <Volume2 className="h-5 w-5" />
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Umay'a sor…"
              aria-label="Umay'a mesaj yaz"
              className="flex-1 min-w-0 rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Gönder"
              className="pi-gradient text-white rounded-xl px-3.5 flex items-center justify-center active:scale-95 transition disabled:opacity-50 flex-shrink-0"
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </button>
          </form>
        </div>
      )}

      <div className="fixed right-4 bottom-20 md:bottom-6 z-50 hidden md:flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Umay'ı kapat" : "Umay'ı aç"}
          aria-expanded={open}
          className="relative flex h-20 w-20 sm:h-24 sm:w-24 items-end justify-center overflow-visible active:scale-95 transition-transform hover:scale-105"
          style={{ filter: "drop-shadow(0 14px 24px rgba(59,7,100,.35))" }}
        >
          <UmayLogo konusuyor={isLoading} />
          {uyariToplam > 0 ? (
            <span className="absolute -top-0.5 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white ring-2 ring-white">
              {uyariToplam}
            </span>
          ) : (
            <span className="absolute top-1 right-2 h-3.5 w-3.5 bg-green-500 ring-2 ring-white rounded-full" />
          )}
        </button>
        <span className="bg-primary text-primary-foreground text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-md leading-tight">
          Umay
        </span>
      </div>
    </>
  );
}
