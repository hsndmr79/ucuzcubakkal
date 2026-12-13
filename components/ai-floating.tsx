"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useAuth } from "@/lib/auth-context";
import { cevapBekleyenSayisi, bekleyenSiparisSayisi } from "@/lib/ai-araclar";
import { Loader2, Send, X, Sparkles, ImagePlus, Mic, Volume2 } from "lucide-react";

type RakipAday = {
  id: string;
  urun: string;
  img: string;
  satıcılar: { magaza: string; pi: string; fiyat: number; puan: number; stok: number; seninMi?: boolean }[];
  seninFiyat: number | null;
  enUcuz: { magaza: string; fiyat: number };
  fark: number | null;
  oneri: string;
};
import { cn } from "@/lib/utils";

// Asistan yalnızca satıcı panelinde ve mağaza sahiplerine (artisan/admin) görünür.

// 3D CSS robot asistan: kubik kafa (altın π), sallanan anten, el kol sallama, gövde ışığı
function AsistanRobot({ small = false, konusuyor = false }: { small?: boolean; konusuyor?: boolean }) {
  const size = small ? 48 : 76;
  return (
    <div
      aria-hidden="true"
      className="relative"
      style={{
        width: size,
        height: size,
        animation: `robotFloat ${konusuyor ? 1.1 : 2.4}s ease-in-out infinite`,
      }}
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

export function AiFloating() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [adaylar, setAdaylar] = useState<RakipAday[] | null>(null);
  const [seciliAday, setSeciliAday] = useState<RakipAday | null>(null);
  const [analizYukleniyor, setAnalizYukleniyor] = useState(false);
  const [dinleniyor, setDinleniyor] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const isSeller = user?.role === "artisan" || user?.role === "admin";
  const endpoint = "/api/satici-ai";
  const quickQuestions = [
    "Stok durumum nedir?",
    "Son 15 günlük hesabı çıkar",
    "Muhasebe özetim nedir?",
    "Kâr zarar durumum nedir?",
    "Yorumlarıma bak",
  ];

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({ api: endpoint }),
  });
  const isLoading = status === "streaming" || status === "submitted";
  const bildirimSayisi = isSeller ? cevapBekleyenSayisi() + bekleyenSiparisSayisi() : 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, open]);

  if (!pathname?.startsWith("/panel") || !isSeller) return null;

  // Ürün fotoğrafı yükle → baskın renk + dosya adı ile aynı ürünü ve rakipleri bul
  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setAnalizYukleniyor(true);
    setAdaylar(null);
    setSeciliAday(null);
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

  // Sesli soru (tarayıcı tanıma; yoksa düğme gizlenir)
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
    const metin = son ? getMessageText(son.parts) : "";
    if (!metin || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(metin.slice(0, 900));
    u.lang = "tr-TR";
    window.speechSynthesis.speak(u);
  };

  return (
    <>
      {/* Açık sohbet penceresi */}
      {open && (
        <div className="fixed right-4 bottom-24 md:bottom-28 z-50 w-[calc(100vw-2rem)] max-w-sm h-[min(560px,72vh)] bg-card border border-border rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
          <div className="pi-gradient text-white px-4 py-3 flex items-center gap-3 flex-shrink-0">
            <div className="flex h-11 w-11 items-center justify-center overflow-visible">
              <div className="origin-center scale-[0.58]">
                <AsistanRobot small konusuyor={isLoading} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-sm leading-tight">Ucuzcu Asistan</p>
              <p className="text-[11px] text-white/80 leading-tight">
                Muhasebe · kargo · yorumlar · raporlar
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Asistanı kapat"
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-0">
            {messages.length === 0 && (
              <div className="text-center pt-6 px-2">
                <p className="text-sm font-bold">Merhaba{user ? ` ${user.name || user.piUsername}` : ""}!</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Muhasebe, kargo takibi, ürün satışları, yorumlar ve raporlar hakkında sorabilirsin.
                </p>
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
            {messages.map((m) => (
              <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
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
                  {getMessageText(m.parts)}
                </div>
              </div>
            ))}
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
          {adaylar && !seciliAday && adaylar.length > 0 && (
            <div className="px-3 pt-2">
              <p className="text-[11px] font-black text-muted-foreground mb-1.5">FOTOĞRAFINA BENZEYEN ÜRÜNLER — İNCELEMEK İÇİN SEÇ:</p>
              <div className="space-y-1.5">
                {adaylar.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSeciliAday(a)}
                    className="w-full flex items-center gap-2.5 rounded-xl border border-border bg-background p-2 text-left hover:border-primary/40 active:scale-[0.98] transition"
                  >
                    <img src={a.img} alt={a.urun} className="h-10 w-10 rounded-lg object-cover flex-shrink-0" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs font-bold truncate">{a.urun}</span>
                      <span className="block text-[11px] text-muted-foreground">
                        {a.satıcılar.length} satıcı · en ucuz {a.enUcuz.fiyat}π ({a.enUcuz.magaza})
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {seciliAday && (
            <div className="px-3 pt-2">
              <div className="rounded-2xl border border-border bg-background p-3">
                <div className="flex items-center gap-2.5 mb-2">
                  <img src={seciliAday.img} alt={seciliAday.urun} className="h-9 w-9 rounded-lg object-cover flex-shrink-0" />
                  <p className="flex-1 min-w-0 text-xs font-black leading-tight">{seciliAday.urun}</p>
                  <button
                    type="button"
                    onClick={() => { setSeciliAday(null); setAdaylar(null); }}
                    aria-label="Rakip analizini kapat"
                    className="p-1 rounded-lg hover:bg-muted transition-colors flex-shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-1">
                  {[...seciliAday.satıcılar]
                    .sort((x, y) => x.fiyat - y.fiyat)
                    .map((s) => (
                      <div key={s.pi} className="flex items-center gap-2 text-xs">
                        <span className="flex-1 min-w-0">
                          <span className="font-bold">{s.magaza}</span>{" "}
                          <span className="text-primary font-semibold">@{s.pi}</span>
                          {s.seninMi && (
                            <span className="ml-1 rounded-full bg-primary text-primary-foreground px-1.5 py-0.5 text-[9px] font-black">Senin mağazan</span>
                          )}
                          {s.fiyat === seciliAday.enUcuz.fiyat && s.magaza === seciliAday.enUcuz.magaza && (
                            <span className="ml-1 rounded-full bg-green-500 text-white px-1.5 py-0.5 text-[9px] font-black">En ucuz</span>
                          )}
                        </span>
                        <span className="text-muted-foreground flex-shrink-0">puan {s.puan} · stok {s.stok}</span>
                        <span className="font-black flex-shrink-0">{s.fiyat}π</span>
                      </div>
                    ))}
                </div>
                {(() => {
                  const fiyatlar = seciliAday.satıcılar.map((s) => s.fiyat);
                  const enUcuzB = Math.min(...fiyatlar);
                  const enPahaliB = Math.max(...fiyatlar);
                  const ortB = Math.round((fiyatlar.reduce((a, b) => a + b, 0) / fiyatlar.length) * 10) / 10;
                  return (
                    <p className="mt-2 text-[11px] font-bold bg-amber-500/10 border border-amber-500/20 rounded-lg p-2 leading-relaxed">
                      Fiyat bandı: en ucuz {enUcuzB}π • ortalama {ortB}π • en pahalı {enPahaliB}π
                    </p>
                  );
                })()}
                <p className="mt-2 text-[11px] font-semibold bg-primary/5 rounded-lg p-2 leading-relaxed">{seciliAday.oneri}</p>
              </div>
            </div>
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
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Asistana sor…"
              aria-label="Asistana mesaj yaz"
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

      {/* Hareketli asistan butonu + etiketi */}
      <div className="fixed right-4 bottom-20 md:bottom-6 z-50 flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Asistanı kapat" : "Asistanı aç"}
          aria-expanded={open}
          className="relative flex h-20 w-20 sm:h-24 sm:w-24 items-end justify-center overflow-visible active:scale-95 transition-transform hover:scale-105"
          style={{ filter: "drop-shadow(0 14px 24px rgba(59,7,100,.35))" }}
        >
          <AsistanRobot konusuyor={isLoading} />
          {bildirimSayisi > 0 ? (
            <span className="absolute -top-0.5 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white ring-2 ring-white">
              {bildirimSayisi}
            </span>
          ) : (
            <span className="absolute top-1 right-2 h-3.5 w-3.5 bg-green-500 ring-2 ring-white rounded-full" />
          )}
        </button>
        <span className="bg-primary text-primary-foreground text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-md leading-tight">
          Asistan
        </span>
      </div>
    </>
  );
}
