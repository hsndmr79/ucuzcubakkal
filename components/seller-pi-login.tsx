"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { UcbLogo } from "@/components/ucb-logo";
import { LogIn, Loader2 } from "lucide-react";

// Satıcı paneli girişi: yalnızca Pi hesabıyla (Pi SDK) yapılır.
// Pi kullanıcı adı satıcı olarak kayıtlı değilse panel açılmaz.
export function SellerPiLogin() {
  const { user, isLoggedIn, isLoading, errorMessage, loginWithPi } = useAuth();
  const saticiDegil = isLoggedIn && user && user.role !== "artisan" && user.role !== "admin";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm bg-card border border-border rounded-3xl shadow-xl p-6 text-center">
        <div className="flex justify-center">
          <UcbLogo size="md" asLink={false} />
        </div>
        <h1 className="mt-5 text-xl font-black">Satıcı Paneli</h1>

        {saticiDegil ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              <strong>@{user!.piUsername}</strong> Pi hesabı henüz satıcı olarak kayıtlı değil.
            </p>
            <Link
              href="/basvuru"
              className="pi-gradient mt-5 w-full text-white font-black py-3.5 rounded-xl inline-flex items-center justify-center gap-2 active:scale-95 transition"
            >
              Satıcı başvurusu yap
            </Link>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              Panele Pi hesabınla giriş yapılır. Şifre gerekmez.
            </p>
            <button
              type="button"
              onClick={() => loginWithPi()}
              disabled={isLoading}
              className="pi-gradient mt-5 w-full text-white font-black py-3.5 rounded-xl inline-flex items-center justify-center gap-2 active:scale-95 transition disabled:opacity-60"
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5" />}
              Pi ile giriş yap
            </button>
            {errorMessage && (
              <p className="mt-3 text-xs font-semibold text-destructive">{errorMessage}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
