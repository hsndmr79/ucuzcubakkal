// Mağaza durum paylaşımları (hikâye halkaları + mağaza sayfası "Güncellemeler" sekmesi).
// Satıcı panelinden paylaşılan durumlar buraya yazılır; ana sayfa halkaları ve
// mağaza sayfası aynı kaydı okur. Takip listesi mevcut useFollowArtisan ile ortaktır
// (localStorage: "followed_artisans").

export type MagazaDurum = { id: string; magazaId: string; metin: string; tarih: number };

export const DURUM_LS_KEY = "ucuzcu-magaza-durumlari-v1";
export const TAKIP_LS_KEY = "followed_artisans";

export type HikayeMagaza = {
  id: string;
  ad: string; // halka etiketi
  tamAd: string;
  harf: string;
  uzmanlik: string;
  hikaye: string;
  urunId: string; // ana sayfa ürün listesindeki öne çıkan ürün
};

export const HIKAYE_MAGAZALARI: HikayeMagaza[] = [
  {
    id: "1", ad: "Ayşe Hanım", tamAd: "Ayşe Hanım Atölyesi", harf: "A", uzmanlik: "El dokuma · Menteşe",
    hikaye: "Annemin bana öğrettiği el dokuma tekniklerini yaşatmak için bu yola girdim. Her ürün, geleneksel motiflerin modern yorumunu taşıyor.",
    urunId: "11",
  },
  {
    id: "2", ad: "Çömlek Sanatı", tamAd: "Çömlek Sanatı", harf: "Ç", uzmanlik: "Seramik & Kil · Çanakkale",
    hikaye: "Çanakkale'nin zengin kil geleneğinden ilham alarak seramik dünyasına adım attım.",
    urunId: "9",
  },
  {
    id: "mehmet", ad: "Mehmet Usta", tamAd: "Bakırcı Mehmet Usta", harf: "M", uzmanlik: "Telkari & bakır işleme",
    hikaye: "Bakırı telkari tekniğiyle tek tek işliyorum; her parça elimden çıkıyor, imzamı üzerinde taşıyor.",
    urunId: "12",
  },
];

const SAAT = 3600000;

export function seedDurumlar(): MagazaDurum[] {
  const simdi = Date.now();
  return [
    { id: "d1", magazaId: "1", metin: "Yeni el dokuma kilimler tezgâhta! Bu hafta keten kırlentlerde Pi indirimi var.", tarih: simdi - 2 * SAAT },
    { id: "d2", magazaId: "1", metin: "Organik pamuk battaniyelerde stok yenilendi, kargolar bugün çıkıyor.", tarih: simdi - 26 * SAAT },
    { id: "d3", magazaId: "2", metin: "Yeni seramik vazolar fırından çıktı, ilk çekimler yakında sayfada.", tarih: simdi - 5 * SAAT },
    { id: "d4", magazaId: "mehmet", metin: "Telkari küpe setinde yeni desenler hazır, sınırlı sayıda üretiyorum.", tarih: simdi - 3 * SAAT },
  ];
}

export function durumlariYukle(): MagazaDurum[] {
  if (typeof window === "undefined") return seedDurumlar();
  try {
    const raw = localStorage.getItem(DURUM_LS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p)) return p as MagazaDurum[];
    }
  } catch {
    /* yok say */
  }
  return seedDurumlar();
}

export function durumlariKaydet(liste: MagazaDurum[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DURUM_LS_KEY, JSON.stringify(liste));
  } catch {
    /* yok say */
  }
}

export function magazaDurumlari(liste: MagazaDurum[], magazaId: string): MagazaDurum[] {
  return liste.filter((d) => d.magazaId === magazaId).sort((a, b) => b.tarih - a.tarih);
}

export function takipEdilenMagazaIdleri(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(TAKIP_LS_KEY);
    const p = raw ? JSON.parse(raw) : [];
    return Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
}

export function goreceliZaman(ts: number): string {
  const fark = Date.now() - ts;
  if (fark < 60000) return "az önce";
  const dk = Math.floor(fark / 60000);
  if (dk < 60) return `${dk} dk önce`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa} sa önce`;
  return `${Math.floor(sa / 24)} gün önce`;
}
