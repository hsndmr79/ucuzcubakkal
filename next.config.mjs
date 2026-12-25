/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
    formats: ["image/webp"],
  },
  // Henüz çalışmayan bölümler gizli: sayfa dosyaları duruyor, bölüm hazır olunca satırı silmek yeterli
  async redirects() {
    return ["/hediye-karti", "/puanlar", "/referans", "/mesajlar", "/fiyatini-soyle"].map((source) => ({
      source,
      destination: "/",
      permanent: false,
    }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          // X-Frame-Options bilerek yok: Pi Browser ve pinet.com uygulamayi iframe icinde acar;
          // SAMEORIGIN bu cerceveyi engelleyip Pi ekosisteminde bos sayfa gosteriyordu.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
    ];
  },
}

export default nextConfig
