import type React from "react";
import type { Metadata, Viewport } from "next";
import { Open_Sans, Playfair_Display, Atma } from "next/font/google";
import { APP_CONFIG } from "@/lib/app-config";
import { generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo";
import { AuthProvider } from "@/lib/auth-context";
import { CartProvider } from "@/lib/cart-context";
import { BottomNav } from "@/components/bottom-nav";
import { AiFloating } from "@/components/ai-floating";
import { UyeFloating } from "@/components/uye-floating";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
  weight: ["400", "600", "700"],
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["700"],
});
const atma = Atma({
  subsets: ["latin"],
  variable: "--font-atma",
  display: "swap",
  weight: ["600", "700"],
});

const appDescription = APP_CONFIG.DESCRIPTION;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3B0764",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ucuzcubakkal.com"),
  title: {
    default: "Ucuzcubakkal — Pi (π) ile Alışverişin Pazaryeri",
    template: "%s | Ucuzcubakkal",
  },
  description: "Elektronikten modaya, evden gıdaya milyonlarca ürün ve yüz binlerce satıcı. Tümü Pi (π) ile, Güvenli Emanet güvencesiyle Ucuzcubakkal'da.",
  manifest: "/manifest.json",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Ucuzcubakkal",
    title: "Ucuzcubakkal — Pi (π) ile Alışverişin Pazaryeri",
    description: "Milyonlarca ürün, yüz binlerce satıcı. Ödemeler yalnızca Pi (π) ile.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ucuzcubakkal — Pi (π) ile Alışverişin Pazaryeri" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ucuzcubakkal",
    description: "Pi (π) ile alışverişin pazaryeri — Güvenli Emanet ile güvenle alışveriş yapın.",
    images: ["/opengraph-image"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Ucuzcubakkal",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" dir="ltr" suppressHydrationWarning>
      <head>
        <meta httpEquiv="X-UA-Compatible" content="IE=edge,chrome=1" />
        <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Ucuzcubakkal" />
        <meta name="dapp-platform" content="pi-network" />
        <meta name="web3-compatible" content="true" />
        <script src="https://sdk.minepi.com/pi-sdk.js" async />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script dangerouslySetInnerHTML={{ __html: "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();});" }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(generateOrganizationSchema()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(generateWebSiteSchema()) }}
        />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="alternate" type="application/rss+xml" title="Ucuzcubakkal RSS" href="/rss.xml" />
      </head>
      <body className={`${openSans.variable} ${playfair.variable} ${atma.variable} font-sans`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
          storageKey="ucuzcubakkal-theme"
        >
          <AuthProvider>
            <CartProvider>
              <div className="pb-16 md:pb-0">
                {children}
                <SiteFooter />
              </div>
              <BottomNav />
              <AiFloating />
              <UyeFloating />
              <Toaster />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
