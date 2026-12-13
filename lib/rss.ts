import { sorgu } from "@/lib/db";

const SITE_URL = (process.env.SITE_URL || "https://ucuzcubakkal.com").replace(/\/$/, "");

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

type RssItem = {
  title: string;
  link: string;
  description: string;
  pubDate: Date;
  category?: string;
  guid: string;
};

// Blog yazıları — app/blog/page.tsx BLOG_POSTS ile aynı veri
const BLOG_YAZILARI = [
  { id: 1, title: "El Dokuma Kilimlerin Hikayesi", excerpt: "Anadolu'nun dört bir yanından gelen geleneksel kilim motifleri ve anlamları. Yüzyıllarca aktarılan bir sanatın modern dünyadaki yeri...", category: "El Sanatları", date: "2026-02-15" },
  { id: 2, title: "Seramik Sanatında Yeni Trendler", excerpt: "Modern seramik tasarımlarında geleneksel ve çağdaş tekniklerin buluşması. Fırın sıcaklıkları, sırlar ve renkler üzerine...", category: "Seramik", date: "2026-02-10" },
  { id: 3, title: "Pi ile Alışverişin Geleceği", excerpt: "Pi Network ekosistemi büyürken e-ticaret pazarı da dijital dönüşümünü yaşıyor. Satıcılar için yeni fırsatlar...", category: "Pi Network", date: "2026-02-05" },
  { id: 4, title: "Ahşap Oymacılığı: Sabır ve Ustalık", excerpt: "Türkiye'nin dört bir yanındaki ahşap ustaları ve onların vazgeçilmez aletleri. Bir ustanın gözünden ahşap işçiliği...", category: "El Sanatları", date: "2026-01-28" },
  { id: 5, title: "Sürdürülebilir Moda: Etik Üretim ve Bilinçli Tüketim", excerpt: "Hızlı modanın yarattığı tahribata karşı, sürdürülebilir giyimin yükselişi. Bilinçli tüketim rehberi...", category: "Moda", date: "2026-01-20" },
  { id: 6, title: "Satıcılarımızla Tanışın: Ayşe Hanım Atölyesi", excerpt: "35 yıldır kilim dokuyan Ayşe Hanım ile atölyesinde bir gün. Başarılı bir satıcının ilham veren hikayesi...", category: "Satıcılar", date: "2026-01-15" },
];

export async function rssXml(): Promise<string> {
  const items: RssItem[] = [];

  for (const y of BLOG_YAZILARI) {
    items.push({
      title: y.title,
      link: `${SITE_URL}/blog/${y.id}`,
      description: y.excerpt,
      pubDate: new Date(y.date),
      category: y.category,
      guid: `${SITE_URL}/blog/${y.id}`,
    });
  }

  // Veritabanındaki satıcı ürünleri (yeni ürünler feed'e anında düşer)
  try {
    const satirlar = (await sorgu(
      "SELECT id, name, description, price, created_at FROM products ORDER BY id DESC LIMIT 20"
    )) as Array<{ id: number; name: string; description?: string | null; price?: number | null; created_at?: string | null }>;
    for (const s of satirlar) {
      const d = s.created_at ? new Date(s.created_at) : new Date();
      items.push({
        title: `${s.name} — ${s.price ?? 0}π`,
        link: `${SITE_URL}/urun/${s.id}`,
        description: (s.description || "").slice(0, 200),
        pubDate: isNaN(d.getTime()) ? new Date() : d,
        category: "Yeni Ürün",
        guid: `${SITE_URL}/urun/${s.id}`,
      });
    }
  } catch {
    /* DB yoksa blog + duyurular yeterli */
  }

  items.push({
    title: "Fiyatını Söyle: bütçeni yaz, satıcılar yarışsın",
    link: `${SITE_URL}/fiyatini-soyle`,
    description: "Ters açık artırma ile en ucuz teklifi Pi (π) ile al; tutar Güvenli Emanet'te güvende bekler.",
    pubDate: new Date("2026-12-10T09:00:00.000Z"),
    category: "Duyuru",
    guid: `${SITE_URL}/fiyatini-soyle-duyuru`,
  });

  items.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  const body = items
    .map(
      (i) =>
        `    <item>\n      <title>${esc(i.title)}</title>\n      <link>${esc(i.link)}</link>\n      <description>${esc(i.description)}</description>\n      <pubDate>${i.pubDate.toUTCString()}</pubDate>\n${
        i.category ? `      <category>${esc(i.category)}</category>\n` : ""
      }      <guid isPermaLink="false">${esc(i.guid)}</guid>\n    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Ucuzcubakkal</title>
    <link>${SITE_URL}</link>
    <description>Pi (π) ile alışverişin pazaryeri: blog yazıları, yeni ürünler ve duyurular.</description>
    <language>tr</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${body}
  </channel>
</rss>`;
}
