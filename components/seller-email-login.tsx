"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { UcbLogo } from "@/components/ucb-logo";
import { Mail, Lock, Eye, EyeOff, LogIn } from "lucide-react";

export function SellerEmailLogin() {
  const { loginWithEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const ok = await loginWithEmail(email, password);
    if (!ok) setError("E-posta veya şifre hatalı. Tekrar dene.");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-card border border-border rounded-3xl shadow-xl p-6"
      >
        <div className="flex justify-center">
          <UcbLogo size="md" asLink={false} />
        </div>
        <h1 className="mt-5 text-xl font-black text-center">Satıcı Paneli Girişi</h1>
        <p className="mt-1 text-sm text-muted-foreground text-center">
          Kayıtlı e-postan ve şifrenle giriş yap.
        </p>

        <label className="mt-6 block text-left">
          <span className="text-xs font-bold text-muted-foreground">E-POSTA</span>
          <div className="relative mt-1.5">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@email.com"
              autoComplete="email"
              className="w-full rounded-xl border border-input bg-background pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </label>

        <label className="mt-4 block text-left">
          <span className="text-xs font-bold text-muted-foreground">ŞİFRE</span>
          <div className="relative mt-1.5">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full rounded-xl border border-input bg-background pl-10 pr-11 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              aria-label={showPass ? "Şifreyi gizle" : "Şifreyi göster"}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </label>

        {error && (
          <p className="mt-3 text-xs font-semibold text-destructive text-center">{error}</p>
        )}

        <button
          type="submit"
          className="pi-gradient mt-5 w-full text-white font-black py-3.5 rounded-xl inline-flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <LogIn className="h-5 w-5" /> Giriş Yap
        </button>

        <p className="mt-4 text-center text-[11px] text-muted-foreground leading-relaxed">
          Satıcı hesabın yoksa başvuru formundan e-postanla üye olabilirsin.
        </p>
      </form>
    </div>
  );
}
