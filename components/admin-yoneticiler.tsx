"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, UserPlus, Ban, Save, Loader2, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PERM_KEYS, ROL_SABLONLARI, type PermMap } from "@/lib/admin-perms";

type Yoneticici = {
  id: number;
  email: string;
  name: string;
  piUsername: string;
  role: string;
  createdAt: string;
  isMain: boolean;
  perms: PermMap;
};

const ROL_ETIKET: Record<string, string> = {
  admin: "Süper Admin",
  yonetici: "Yönetici",
  moderator: "Moderatör",
  destek: "Destek",
  artisan: "Satıcı",
};

export function AdminYoneticiler({ token, canAssign }: { token: string; canAssign: boolean }) {
  const { toast } = useToast();
  const [liste, setListe] = useState<Yoneticici[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [email, setEmail] = useState("");
  const [ad, setAd] = useState("");
  const [rol, setRol] = useState("yonetici");
  const [perms, setPerms] = useState<PermMap>({ ...ROL_SABLONLARI.yonetici.perms });
  const [satirPerms, setSatirPerms] = useState<Record<number, PermMap>>({});

  const yukle = () => {
    setYukleniyor(true);
    fetch("/api/admin/yetkiler", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((j) => {
        if (j?.ok && Array.isArray(j.yoneticiler)) {
          setListe(j.yoneticiler);
          const baslangic: Record<number, PermMap> = {};
          for (const y of j.yoneticiler) baslangic[y.id] = { ...y.perms };
          setSatirPerms(baslangic);
        }
      })
      .catch(() => {})
      .finally(() => setYukleniyor(false));
  };

  useEffect(() => {
    yukle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const rolDegistir = (k: string) => {
    setRol(k);
    setPerms({ ...ROL_SABLONLARI[k].perms });
  };

  const kaydet = async () => {
    if (!email.trim() || !ad.trim()) {
      toast({ title: "E-posta ve ad gerekli", variant: "destructive" });
      return;
    }
    try {
      const r = await fetch("/api/admin/yetkiler", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: email.trim(), name: ad.trim(), rol, perms }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j?.ok) {
        toast({
          title: "Yönetici kaydedildi",
          description: j.geciciSifre ? `Geçici şifre: ${j.geciciSifre}` : email.trim(),
        });
        setEmail("");
        setAd("");
        yukle();
      } else {
        toast({ title: "Kayıt başarısız", description: j?.error || "", variant: "destructive" });
      }
    } catch {
      toast({ title: "Kayıt başarısız", variant: "destructive" });
    }
  };

  const satirKaydet = async (y: Yoneticici) => {
    const p = satirPerms[y.id] || y.perms;
    try {
      const r = await fetch("/api/admin/yetkiler", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId: y.id, perms: p }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j?.ok) {
        toast({ title: "Yetkiler güncellendi" });
        yukle();
      } else {
        toast({ title: "Güncelleme başarısız", description: j?.error || "", variant: "destructive" });
      }
    } catch {
      toast({ title: "Güncelleme başarısız", variant: "destructive" });
    }
  };

  const iptalEt = async (y: Yoneticici) => {
    try {
      const r = await fetch("/api/admin/yetkiler", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ islem: "iptal", userId: y.id }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j?.ok) {
        toast({ title: "Yönetici yetkisi iptal edildi" });
        yukle();
      } else {
        toast({ title: "İptal başarısız", description: j?.error || "", variant: "destructive" });
      }
    } catch {
      toast({ title: "İptal başarısız", variant: "destructive" });
    }
  };

  const permIzgarasi = (
    aktif: PermMap,
    degistir: (k: string, v: boolean) => void,
    disabled: boolean
  ) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5">
      {PERM_KEYS.map((p) => (
        <label key={p.k} className="flex items-center gap-1.5 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={!!aktif[p.k]}
            disabled={disabled}
            onChange={(e) => degistir(p.k, e.target.checked)}
            className="accent-purple-600 h-3.5 w-3.5"
          />
          {p.label}
        </label>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <Card className="border border-border shadow-none">
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" /> Yönetici Atama ve Yetkilendirme
          </CardTitle>
          <CardDescription className="text-xs">
            Yeni yönetici atayın; her yöneticinin panelde hangi bölümleri yönetebileceğini tek tek yetkilendirin.
          </CardDescription>
        </CardHeader>
      </Card>

      {!canAssign && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 shadow-none">
          <CardContent className="p-4 flex gap-2 text-sm text-amber-800 dark:text-amber-300">
            <Lock className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span>
              Yönetici atama yetkiniz yok. Bu bölüm yalnızca &ldquo;Yönetici Atama&rdquo; iznine sahip yöneticilere açıktır; aşağıdaki
              liste görüntüleme amaçlıdır.
            </span>
          </CardContent>
        </Card>
      )}

      {canAssign && (
        <Card className="border border-border shadow-none">
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-primary" /> Yeni Yönetici Ata
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">E-posta</Label>
                <Input className="h-9 text-sm" placeholder="yonetici@ornek.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Ad Soyad</Label>
                <Input className="h-9 text-sm" placeholder="Ad Soyad" value={ad} onChange={(e) => setAd(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Rol Şablonu</Label>
                <select
                  value={rol}
                  onChange={(e) => rolDegistir(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  {Object.entries(ROL_SABLONLARI).map(([k, t]) => (
                    <option key={k} value={k}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground mb-2">VERİLECEK İZİNLER</p>
              {permIzgarasi(perms, (k, v) => setPerms((prev) => ({ ...prev, [k]: v })), false)}
            </div>
            <Button size="sm" className="font-bold gap-1.5" onClick={kaydet}>
              <UserPlus className="h-4 w-4" /> Yöneticiyi Kaydet
            </Button>
            <p className="text-[11px] text-muted-foreground">
              Yeni yöneticiye geçici şifre üretilir ve kayıt bildiriminde gösterilir; yönetici ilk girişte şifresini değiştirmelidir.
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="border border-border shadow-none">
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle className="text-sm font-semibold">Yöneticiler ({liste.length})</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5 space-y-4">
          {yukleniyor ? (
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Yükleniyor…
            </p>
          ) : liste.length === 0 ? (
            <p className="text-sm text-muted-foreground">Kayıtlı yönetici yok.</p>
          ) : (
            liste.map((y) => {
              const aktifPerms = satirPerms[y.id] || y.perms;
              const kilitli = y.isMain || !canAssign;
              return (
                <div key={y.id} className="border border-border rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="h-9 w-9 rounded-full bg-primary/10 text-primary font-black flex items-center justify-center flex-shrink-0">
                      {(y.name || "?").charAt(0).toUpperCase()}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold leading-tight flex items-center gap-2 flex-wrap">
                        {y.name}
                        <Badge variant="secondary" className="text-[10px]">
                          {ROL_ETIKET[y.role] || y.role}
                        </Badge>
                        {y.isMain && <Badge className="text-[10px] bg-primary text-primary-foreground">Ana Yönetici</Badge>}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {y.email}
                        {y.piUsername ? ` · @${y.piUsername}` : ""}
                      </p>
                    </div>
                    {!y.isMain && canAssign && (
                      <div className="flex gap-2 flex-shrink-0">
                        <Button size="sm" className="h-8 text-xs gap-1" onClick={() => satirKaydet(y)}>
                          <Save className="h-3.5 w-3.5" /> Yetkileri Kaydet
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs gap-1 text-destructive hover:text-destructive"
                          onClick={() => iptalEt(y)}
                        >
                          <Ban className="h-3.5 w-3.5" /> İptal Et
                        </Button>
                      </div>
                    )}
                  </div>
                  {permIzgarasi(
                    aktifPerms,
                    (k, v) => setSatirPerms((prev) => ({ ...prev, [y.id]: { ...(prev[y.id] || y.perms), [k]: v } })),
                    kilitli
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
