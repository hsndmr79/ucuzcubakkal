"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth, dbToken } from "@/lib/auth-context";
import { KvkkNotu } from "@/components/kvkk-notu";

const TASLAK = "ucb_seller_draft";
const KATEGORILER = [
  "El Sanatları", "Elektronik", "Moda & Giyim", "Ev & Yaşam", "Gıda & İçecek",
  "Spor & Outdoor", "Kitap & Hobi", "Mücevher", "Diğer",
];
const BOLGELER = ["Türkiye", "Avrupa", "ABD & Kanada", "Orta Doğu", "Asya", "Afrika", "Güney Amerika", "Tüm Dünya"];

const BOS = {
  email: "",
  phone: "",
  sellerType: "individual" as "individual" | "corporate",
  storeName: "",
  craft: "",
  bio: "",
  city: "",
  country: "Türkiye",
  shippingCountries: ["Türkiye"],
  ownCargo: false,
};
type Form = typeof BOS;

function Secenek({ secili, onClick, children }: { secili: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={secili}
      onClick={onClick}
      className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
        secili ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/50 text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

export default function BasvuruPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { loginWithPi, user } = useAuth();
  const [form, setForm] = useState<Form>(BOS);
  const [kabul, setKabul] = useState(false);
  const [girisYapiliyor, setGirisYapiliyor] = useState(false);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [taslakOkundu, setTaslakOkundu] = useState(false);

  const yaz = <K extends keyof Form>(alan: K, deger: Form[K]) => setForm((f) => ({ ...f, [alan]: deger }));

  // Taslak yalnızca bu cihazda durur, gönderince silinir
  useEffect(() => {
    try {
      const eski = JSON.parse(localStorage.getItem(TASLAK) || "null")?.form;
      if (eski) {
        const alinan = Object.fromEntries(Object.keys(BOS).filter((k) => k in eski).map((k) => [k, eski[k]]));
        setForm({ ...BOS, ...alinan });
      }
    } catch {
      // bozuk taslak yok sayılır
    }
    setTaslakOkundu(true);
  }, []);
  useEffect(() => {
    if (!taslakOkundu) return;
    try {
      localStorage.setItem(TASLAK, JSON.stringify({ form }));
    } catch {
      // depolama kapalıysa taslaksız devam edilir
    }
  }, [form, taslakOkundu]);

  const piGiris = async () => {
    setGirisYapiliyor(true);
    try {
      await loginWithPi();
    } catch {
      toast({ title: "Pi girişi yapılamadı", description: "Siteyi Pi Browser ile açıp tekrar deneyin.", variant: "destructive" });
    }
    setGirisYapiliyor(false);
  };

  const bolgeSec = (b: string) => {
    if (b === "Tüm Dünya") return yaz("shippingCountries", [b]);
    const kalan = form.shippingCountries.filter((x) => x !== "Tüm Dünya");
    yaz("shippingCountries", kalan.includes(b) ? kalan.filter((x) => x !== b) : [...kalan, b]);
  };

  const eksik = () => {
    if (!user) return "Önce Pi hesabınızla giriş yapın.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Geçerli bir e-posta adresi yazın.";
    if (form.storeName.trim().length < 3) return "Mağaza adı en az 3 karakter olmalı.";
    if (!form.craft) return "Bir satış kategorisi seçin.";
    if (form.bio.trim().length < 50) return "Mağaza tanıtımı en az 50 karakter olmalı.";
    if (!form.shippingCountries.length) return "En az bir kargo bölgesi seçin.";
    if (!kabul) return "Kullanım koşullarını kabul etmelisiniz.";
    return "";
  };

  const gonder = async (e: React.FormEvent) => {
    e.preventDefault();
    let hata = eksik();
    if (hata) {
      toast({ title: "Eksik bilgi", description: hata, variant: "destructive" });
      return;
    }
    setGonderiliyor(true);
    try {
      const { craft, ...alanlar } = form;
      const r = await fetch("/api/db/basvurular", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${dbToken() ?? ""}` },
        body: JSON.stringify({ ...alanlar, category: craft }),
      });
      if (!r.ok) hata = (await r.json().catch(() => ({})))?.error || "Lütfen tekrar deneyin.";
    } catch {
      hata = "Bağlantı kurulamadı. Lütfen tekrar deneyin.";
    }
    setGonderiliyor(false);
    if (hata) {
      toast({ title: "Başvuru gönderilemedi", description: hata, variant: "destructive" });
      return;
    }
    localStorage.removeItem(TASLAK);
    router.push("/basvuru/tamamlandi");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header showBack title="Satıcı Ol" />
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <h1 className="font-serif text-2xl font-bold mb-1">Satıcı Başvurusu</h1>
        <p className="text-sm text-muted-foreground mb-5">
          Formu doldurun, ekibimiz inceleyip size dönüş yapsın. Onaylanınca satıcı paneline Pi hesabınızla girersiniz.
        </p>
        <Card>
          <CardContent className="p-6">
            <form onSubmit={gonder} className="space-y-5" noValidate>
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm">
                {user ? (
                  <p className="flex items-center gap-2 text-green-700 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                    <span>Pi hesabınız: <strong>@{user.piUsername}</strong></span>
                  </p>
                ) : (
                  <Button type="button" onClick={piGiris} disabled={girisYapiliyor} className="w-full gap-2">
                    {girisYapiliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
                    Pi ile Oturum Aç
                  </Button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">E-posta *</Label>
                  <Input id="email" type="email" placeholder="ornek@email.com" value={form.email} onChange={(e) => yaz("email", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon / WhatsApp</Label>
                  <Input id="phone" type="tel" placeholder="+90 5xx xxx xx xx" value={form.phone} onChange={(e) => yaz("phone", e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Satıcı tipi *</Label>
                <div className="flex gap-2">
                  <Secenek secili={form.sellerType === "individual"} onClick={() => yaz("sellerType", "individual")}>Bireysel</Secenek>
                  <Secenek secili={form.sellerType === "corporate"} onClick={() => yaz("sellerType", "corporate")}>Kurumsal</Secenek>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="storeName">Mağaza adı *</Label>
                <Input id="storeName" maxLength={200} placeholder="Örn: Anadolu El Sanatları" value={form.storeName} onChange={(e) => yaz("storeName", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Ana satış kategorisi *</Label>
                <div className="flex flex-wrap gap-2">
                  {KATEGORILER.map((k) => (
                    <Secenek key={k} secili={form.craft === k} onClick={() => yaz("craft", k)}>{k}</Secenek>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Mağaza tanıtımı *</Label>
                <Textarea id="bio" rows={4} maxLength={2000} placeholder="Ne satacağınızı ve mağazanızı anlatın (en az 50 karakter)" value={form.bio} onChange={(e) => yaz("bio", e.target.value)} />
                <p className="text-xs text-right text-muted-foreground">{form.bio.trim().length} / en az 50</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="city">Şehir</Label>
                  <Input id="city" placeholder="İstanbul" value={form.city} onChange={(e) => yaz("city", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Ülke</Label>
                  <Input id="country" value={form.country} onChange={(e) => yaz("country", e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Kargo bölgeleri *</Label>
                <div className="flex flex-wrap gap-2">
                  {BOLGELER.map((b) => (
                    <Secenek key={b} secili={form.shippingCountries.includes(b)} onClick={() => bolgeSec(b)}>{b}</Secenek>
                  ))}
                </div>
                <label className="flex items-center gap-3 cursor-pointer pt-1 text-sm">
                  <input type="checkbox" className="h-4 w-4 accent-primary" checked={form.ownCargo} onChange={(e) => yaz("ownCargo", e.target.checked)} />
                  Kendi anlaşmalı kargom var
                </label>
              </div>

              <div className="space-y-3 border-t border-border pt-4">
                <KvkkNotu />
                <label className="flex items-start gap-3 cursor-pointer text-sm text-muted-foreground">
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-primary flex-shrink-0" checked={kabul} onChange={(e) => setKabul(e.target.checked)} />
                  <span>
                    <Link href="/kullanim-kosullari" target="_blank" className="text-primary underline">Kullanım koşullarını</Link> okudum, kabul ediyorum. Ürünlerimin gerçek ve yasal olduğunu taahhüt ediyorum.
                  </span>
                </label>
                <Button type="submit" className="w-full h-11 gap-2" disabled={gonderiliyor}>
                  {gonderiliyor && <Loader2 className="h-4 w-4 animate-spin" />}
                  {gonderiliyor ? "Gönderiliyor..." : "Başvuruyu Gönder"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
