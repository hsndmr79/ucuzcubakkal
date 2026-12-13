"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { PI_NETWORK_CONFIG } from "@/lib/system-config";

export type User = {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  role: "buyer" | "artisan" | "admin";
  piUsername: string;
  piUid: string;
};

type AuthStatus = "idle" | "loading" | "authenticated" | "error";

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  status: AuthStatus;
  errorMessage: string | null;
  loginWithPi: () => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

// Pi SDK tipi hooks/use-pi-network-authentication.ts içinde tek kaynaktan tanımlıdır;
// buradaki çağrılar (window as any).Pi üzerinden yapılır.

const STORAGE_KEY = "ucuzcubakkal_pi_user";
export const DB_TOKEN_KEY = "ucuzcubakkal_db_token";

export function dbToken(): string | null {
  try { return localStorage.getItem(DB_TOKEN_KEY); } catch { return null; }
}

// Gerçek Pi SDK URL'si — placeholder değilse kullan, yoksa CDN'den yükle
const PI_SDK_URL = (PI_NETWORK_CONFIG.SDK_URL && !PI_NETWORK_CONFIG.SDK_URL.includes("PLACEHOLDER"))
  ? PI_NETWORK_CONFIG.SDK_URL
  : "https://sdk.minepi.com/pi-sdk.js";

function isInPiBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent ?? "";
  return ua.includes("PiBrowser") || ua.includes("Pi/") || !!window.Pi;
}

function isInIframe(): boolean {
  try { return window.self !== window.top; } catch { return true; }
}

async function loadPiSDK(): Promise<boolean> {
  if (typeof window.Pi !== "undefined") return true;
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = PI_SDK_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false); // hata fırlatma, false döndür
    document.head.appendChild(script);
  });
}

function requestParentCredentials(): Promise<{ accessToken: string; appId: string | null } | null> {
  if (!isInIframe()) return Promise.resolve(null);
  const requestId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      window.removeEventListener("message", handler);
      resolve(null);
    }, 2000);
    const handler = (event: MessageEvent) => {
      if (event.source !== window.parent) return;
      let data: any;
      try { data = typeof event.data === "string" ? JSON.parse(event.data) : event.data; } catch { return; }
      if (data?.type !== "@pi:app:sdk:communication_information_request" || data?.id !== requestId) return;
      clearTimeout(timeout);
      window.removeEventListener("message", handler);
      const token = data?.payload?.accessToken;
      resolve(token ? { accessToken: token, appId: data?.payload?.appId ?? null } : null);
    };
    window.addEventListener("message", handler);
    window.parent.postMessage(
      JSON.stringify({ type: "@pi:app:sdk:communication_information_request", id: requestId }), "*"
    );
  });
}

// Pi erişim belirtecini sunucuda (/api/pi/giris → Pi /v2/me) doğrular.
// Doğrulanmamış kullanıcıyla oturum açılmaz; demo/yedek hesap yoktur.
async function verifyOnServer(accessToken: string): Promise<{ user: User; token: string | null }> {
  const res = await fetch("/api/pi/giris", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accessToken }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data.user) {
    throw new Error(data?.error || "Pi girişi doğrulanamadı. Lütfen tekrar deneyin.");
  }
  const u = data.user;
  return {
    token: data.token ?? null,
    user: {
      id: String(u.id),
      name: u.name,
      piUsername: u.piUsername,
      piUid: u.piUid,
      role: u.role === "artisan" || u.role === "admin" ? u.role : "buyer",
    },
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sayfa yüklendiğinde kayıtlı oturumu geri yükle
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      // Eski sürümlerden kalan demo / QR oturumları geçersizdir
      const gecersiz = !parsed || /^(demo_|qr_|uid_|seller_)/.test(String(parsed.id)) || /^(qr_|uid_|seller_)/.test(String(parsed.piUid || ""));
      if (saved && gecersiz) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(DB_TOKEN_KEY);
      } else if (parsed) {
        setUser(parsed);
        setStatus("authenticated");
        return;
      }
    } catch { /* */ }
    setStatus("idle");
  }, []);

  const loginWithPi = useCallback(async () => {
    setStatus("loading");
    setErrorMessage(null);
    try {
      let accessToken: string | null = null;

      // Adım 1 — iframe üzerinden token al (Pi Browser / pinet önizleme)
      const parentCreds = await requestParentCredentials();
      if (parentCreds) accessToken = parentCreds.accessToken;

      // Adım 2 — Pi SDK ile kimlik doğrula (Pi Browser ortamı)
      if (!accessToken) {
        const sdkLoaded = await loadPiSDK();
        if (!sdkLoaded || typeof window.Pi === "undefined" || !isInPiBrowser()) {
          throw new Error("Giriş yalnızca Pi Browser içinde Pi hesabınızla yapılabilir.");
        }
        const piSdk: any = window.Pi;
        await piSdk.init({ version: "2.0", sandbox: PI_NETWORK_CONFIG.SANDBOX });
        const auth: any = await Promise.race([
          piSdk.authenticate(["username", "payments"], { onIncompletePaymentFound: () => {} }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Pi girişi zaman aşımına uğradı. Uygulamayı Pi Browser içinde açın.")), 60000)
          ),
        ]);
        accessToken = auth?.accessToken ?? null;
      }
      if (!accessToken) throw new Error("Pi girişi tamamlanamadı.");

      // Adım 3 — sunucuda doğrula
      const { user: loggedUser, token } = await verifyOnServer(accessToken);
      setUser(loggedUser);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser));
        if (token) localStorage.setItem(DB_TOKEN_KEY, token);
      } catch { /* */ }
      setStatus("authenticated");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Giriş sırasında bir hata oluştu.";
      setErrorMessage(msg);
      setStatus("error");
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setStatus("idle");
    setErrorMessage(null);
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(DB_TOKEN_KEY); } catch { /* */ }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: status === "loading",
        isLoggedIn: status === "authenticated" && !!user,
        status,
        errorMessage,
        loginWithPi,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth, AuthProvider içinde kullanılmalıdır");
  return ctx;
}
