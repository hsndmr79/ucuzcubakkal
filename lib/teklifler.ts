// Fiyatını Söyle (ters açık artırma) ortak veri katmanı.
// Üye sayfası (/fiyatini-soyle) ve satıcı paneli "Gelen Teklifler" sekmesi
// aynı localStorage kaydını paylaşır: satıcının verdiği teklif üye sayfasında görünür.

export type Teklif = { satici: string; fiyat: number; mesaj: string };
export type Talep = {
  id: string;
  urun: string;
  kategori: string;
  butce: number;
  alici: string;
  bitisAt: number; // epoch ms — canlı geri sayım buradan hesaplanır
  teklifler: Teklif[];
};
export type TeklifKabul = { satici: string; fiyat: number; siparisNo: string };

export const TEKLIF_LS_KEY = "ucuzcu-fiyatini-soyle-v2";
const ESKI_LS_KEY = "ucuzcu-fiyatini-soyle-v1";
const SAAT = 3600000;

export const TEKLIF_KATEGORILER = ["Elektronik", "Moda", "Ev & Yaşam", "Süpermarket", "Spor & Outdoor", "Kozmetik", "Anne & Çocuk", "Diğer"];

export const TEKLIF_SATICI_HAVUZU: Record<string, string[]> = {
  Elektronik: ["Teknoloji Dünyası", "SesDükkanı", "MobilAksesuar"],
  Moda: ["Spor34", "GiyimKale", "ModaCenter"],
  "Ev & Yaşam": ["EvAletleri", "MutfakPro", "Dekor34"],
};

export function seedTalepler(): Talep[] {
  const simdi = Date.now();
  return [
    {
      id: "seed-1", urun: "Kablosuz Kulaklık (ANC, 40 saat pil)", kategori: "Elektronik", butce: 450, alici: "m***t", bitisAt: simdi + 47 * SAAT,
      teklifler: [
        { satici: "SesDükkanı", fiyat: 430, mesaj: "Kargo ücretsiz, bugün kargoda." },
        { satici: "Teknoloji Dünyası", fiyat: 438, mesaj: "2 yıl garanti, faturası ile." },
        { satici: "MobilAksesuar", fiyat: 445, mesaj: "Stokta hemen teslim." },
      ],
    },
    {
      id: "seed-2", urun: "Spor Ayakkabı (42 numara, koşu)", kategori: "Moda", butce: 600, alici: "a***a", bitisAt: simdi + 26 * SAAT,
      teklifler: [
        { satici: "Spor34", fiyat: 575, mesaj: "Orijinal ürün, değişim hakkı var." },
        { satici: "Ayakkabı Dünyası", fiyat: 590, mesaj: "Yarın kargoda." },
      ],
    },
    {
      id: "seed-3", urun: "Espresso Kahve Makinesi (19 bar)", kategori: "Ev & Yaşam", butce: 2800, alici: "k***e", bitisAt: simdi + 71 * SAAT,
      teklifler: [
        { satici: "EvAletleri", fiyat: 2650, mesaj: "Ücretsiz kurulum desteği." },
        { satici: "MutfakPro", fiyat: 2720, mesaj: "1 yıl ek garanti hediye." },
      ],
    },
    {
      id: "seed-4", urun: "Akıllı Saat (Series 9, GPS)", kategori: "Elektronik", butce: 1250, alici: "s***l", bitisAt: simdi + 5 * SAAT + 24 * 60000,
      teklifler: [
        { satici: "Teknoloji Dünyası", fiyat: 1180, mesaj: "Kapalı kutu, seri numaralı." },
        { satici: "MobilAksesuar", fiyat: 1210, mesaj: "Ek kordon hediyeli." },
      ],
    },
    {
      id: "seed-5", urun: "Kış Montu (M beden, su geçirmez)", kategori: "Moda", butce: 750, alici: "z***n", bitisAt: simdi + 49 * SAAT,
      teklifler: [
        { satici: "GiyimKale", fiyat: 710, mesaj: "Beden değişimi ücretsiz." },
        { satici: "ModaCenter", fiyat: 735, mesaj: "Aynı gün kargo." },
      ],
    },
  ];
}

export function otomatikTeklifler(butce: number, kategori: string): Teklif[] {
  const havuz = TEKLIF_SATICI_HAVUZU[kategori] ?? ["UcuzcuStore", "PazarYeri", "MegaSatış"];
  return [
    { satici: havuz[0], fiyat: Math.max(1, Math.round(butce * 0.94)), mesaj: "Bütçenizin altında teklif veriyoruz, kargo ücretsiz." },
    { satici: havuz[1] ?? havuz[0], fiyat: Math.max(1, Math.round(butce * 0.97)), mesaj: "Aynı gün kargoda, Güvenli Emanet güvencesiyle." },
  ];
}

// Canlı geri sayım metni: 1 günden uzunsa "2 gün 3 saat kaldı", değilse "05:23:41 kaldı"
export function kalanYazi(bitisAt: number, simdi: number): string {
  const fark = bitisAt - simdi;
  if (fark <= 0) return "Süre doldu";
  const toplamSn = Math.floor(fark / 1000);
  const gun = Math.floor(toplamSn / 86400);
  if (gun >= 1) {
    const saat = Math.floor((toplamSn % 86400) / 3600);
    return `${gun} gün ${saat} saat kaldı`;
  }
  const h = String(Math.floor(toplamSn / 3600)).padStart(2, "0");
  const m = String(Math.floor((toplamSn % 3600) / 60)).padStart(2, "0");
  const s = String(toplamSn % 60).padStart(2, "0");
  return `${h}:${m}:${s} kaldı`;
}

function eskiyiNormalizeEt(t: Record<string, unknown>): Talep {
  const sureStr = typeof t.sure === "string" ? t.sure : "";
  let ms = 72 * SAAT;
  const m = sureStr.match(/(\d+)\s*(saat|gün)/);
  if (m) ms = parseInt(m[1], 10) * (m[2] === "gün" ? 24 * SAAT : SAAT);
  return {
    id: typeof t.id === "string" ? t.id : `talep-eski-${Math.random()}`,
    urun: typeof t.urun === "string" ? t.urun : "Ürün",
    kategori: typeof t.kategori === "string" ? t.kategori : "Diğer",
    butce: typeof t.butce === "number" ? t.butce : 0,
    alici: typeof t.alici === "string" ? t.alici : "Sen",
    bitisAt: typeof t.bitisAt === "number" ? t.bitisAt : Date.now() + ms,
    teklifler: Array.isArray(t.teklifler) ? (t.teklifler as Teklif[]) : [],
  };
}

export function teklifleriYukle(): { talepler: Talep[]; kabul: Record<string, TeklifKabul> } {
  const seeds = seedTalepler();
  if (typeof window === "undefined") return { talepler: seeds, kabul: {} };
  try {
    const raw = localStorage.getItem(TEKLIF_LS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p.talepler) && p.talepler.length) {
        return { talepler: p.talepler as Talep[], kabul: (p.kabul ?? {}) as Record<string, TeklifKabul> };
      }
    }
    // v1 göçü: eski anahtardaki kullanıcı talepleri + kabuller
    const eski = localStorage.getItem(ESKI_LS_KEY);
    if (eski) {
      const p1 = JSON.parse(eski);
      const kullanici: Talep[] = Array.isArray(p1.talepler) ? p1.talepler.map((t: Record<string, unknown>) => eskiyiNormalizeEt(t)) : [];
      const kabul1 = (p1.kabul ?? {}) as Record<string, TeklifKabul>;
      if (kullanici.length || Object.keys(kabul1).length) {
        return { talepler: [...kullanici, ...seeds], kabul: kabul1 };
      }
    }
    return { talepler: seeds, kabul: {} };
  } catch {
    return { talepler: seeds, kabul: {} };
  }
}

export function teklifleriKaydet(talepler: Talep[], kabul: Record<string, TeklifKabul>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TEKLIF_LS_KEY, JSON.stringify({ talepler, kabul }));
  } catch {
    /* yok say */
  }
}
