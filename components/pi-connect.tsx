"use client";

import { useEffect, useState } from "react";
import { HandMetal } from "lucide-react";
import { PI_NETWORK_CONFIG } from "@/lib/system-config";

type PiWindow = Window & {
  Pi?: {
    init: (opts: { version: string; sandbox: boolean }) => void;
    authenticate: (
      scopes: string[],
      onIncompletePaymentFound: (payment: unknown) => void
    ) => Promise<{ user: { username: string } }>;
  };
};

export function PiConnect() {
  const [user, setUser] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const pi = (window as PiWindow).Pi;
    if (pi) {
      try {
        pi.init({ version: "2.0", sandbox: PI_NETWORK_CONFIG.SANDBOX });
      } catch {
        /* Pi Browser disinda init yapilmaz */
      }
    }
  }, []);

  const connect = async () => {
    const pi = (window as PiWindow).Pi;
    if (!pi) {
      setNotice("Pi ile baglanmak icin Pi Browser'da acin");
      setTimeout(() => setNotice(null), 3200);
      return;
    }
    setBusy(true);
    try {
      const auth = await pi.authenticate(["username", "payments", "wallet"], () => {});
      setUser(auth?.user?.username ?? null);
    } catch {
      setNotice("Baglanti tamamlanamadi");
      setTimeout(() => setNotice(null), 3200);
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <span className="pi-gradient text-white text-xs font-bold h-9 px-3 rounded-xl inline-flex items-center gap-1.5" title="Pi hesabi bagli">
        π @{user}
      </span>
    );
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={connect}
        disabled={busy}
        className="pi-gradient text-white text-xs font-bold h-8 min-h-0 px-3 rounded-lg inline-flex items-center gap-1.5 ring-1 ring-white/40 hover:opacity-90 active:scale-95 transition disabled:opacity-60"
        aria-label="Pi ile baglan"
      >
        <HandMetal className="h-3.5 w-3.5" />
        {busy ? "Baglaniliyor…" : "Pi ile Baglan"}
      </button>
      {notice && (
        <span className="absolute right-0 top-12 z-50 whitespace-nowrap bg-card text-foreground border border-border shadow-lg rounded-xl px-3 py-2 text-xs font-semibold">
          {notice}
        </span>
      )}
    </span>
  );
}
