// Paylaşım görseli üreticisi: /api/og?title=...&price=...&cat=...
// SVG üretilir (Türkçe karakterler ve Windows yolu sorunu olmadan her ortamda çalışır).
function kacis(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = kacis((searchParams.get("title") || "Ucuzcubakkal").slice(0, 90));
  const price = kacis((searchParams.get("price") || "").slice(0, 20));
  const cat = kacis((searchParams.get("cat") || "Ucuzcubakkal").slice(0, 40));
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2B0D4A"/>
      <stop offset="55%" stop-color="#3B0764"/>
      <stop offset="100%" stop-color="#6D28D9"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="64" y="56" width="72" height="72" rx="20" fill="#FDBA42"/>
  <text x="100" y="108" font-family="Arial, sans-serif" font-size="48" font-weight="900" fill="#3B0764" text-anchor="middle">π</text>
  <text x="156" y="92" font-family="Arial, sans-serif" font-size="30" font-weight="800" fill="#ffffff">Ucuzcubakkal</text>
  <text x="156" y="124" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#FDBA42">${cat}</text>
  <text x="64" y="320" font-family="Arial, sans-serif" font-size="60" font-weight="900" fill="#ffffff">${title}</text>
  <text x="64" y="540" font-family="Arial, sans-serif" font-size="28" fill="#E9D5FF">Pi (π) ile güvenle alışveriş</text>
  ${price ? `<rect x="880" y="490" width="256" height="76" rx="38" fill="#FDBA42"/><text x="1008" y="543" font-family="Arial, sans-serif" font-size="42" font-weight="900" fill="#3B0764" text-anchor="middle">${price}</text>` : ""}
</svg>`;
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
