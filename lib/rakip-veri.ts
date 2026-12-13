// Rakip ürün kataloğu (demo): aynı ürünü satan mağazalar ve fiyatları.
// Veritabanı aşamasında bu kayıtlar gerçek mağaza verileriyle değişecek.

export type SaticiTeklif = {
  magaza: string;
  pi: string;
  fiyat: number;
  puan: number;
  stok: number;
  seninMi?: boolean;
};

export type RakipUrun = {
  id: string;
  urun: string;
  img: string;
  renk: string; // fotoğraf eşleştirme için ürünün baskın rengi (hex)
  satıcılar: SaticiTeklif[];
};

const U = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

export const KATALOG: RakipUrun[] = [
  {
    id: "kilim-yastik",
    urun: "El Dokuma Kilim Yastık",
    img: U("1600166898405-da9535204843"),
    renk: "#B07D4F",
    satıcılar: [
      { magaza: "Ayşe Hanım Atölyesi", pi: "aysehanimatolyesi", fiyat: 125, puan: 4.9, stok: 24, seninMi: true },
      { magaza: "Anatolia Home", pi: "anatoliahome", fiyat: 118, puan: 4.7, stok: 40 },
      { magaza: "ModaTrend", pi: "modatrend", fiyat: 132, puan: 4.6, stok: 15 },
    ],
  },
  {
    id: "seramik-vazo",
    urun: "Seramik Vazo",
    img: U("1578500494198-246f612d3b3d"),
    renk: "#5E8B7E",
    satıcılar: [
      { magaza: "Çömlek Sanatı", pi: "comleksanati", fiyat: 89, puan: 4.8, stok: 35, seninMi: true },
      { magaza: "Seramik İzmir", pi: "seramikizmir", fiyat: 82, puan: 4.5, stok: 60 },
      { magaza: "Cam Sanatı Atölyesi", pi: "camsanati", fiyat: 95, puan: 4.7, stok: 22 },
    ],
  },
  {
    id: "el-orgusu-canta",
    urun: "El Örgüsü Çanta",
    img: U("1548036328-c9fa89d128fa"),
    renk: "#B45309",
    satıcılar: [
      { magaza: "El Örgüsü Atölyesi", pi: "elorgusu", fiyat: 160, puan: 4.8, stok: 12, seninMi: true },
      { magaza: "Anadolu Çanta", pi: "anadolucanta", fiyat: 149, puan: 4.6, stok: 30 },
      { magaza: "ModaTrend", pi: "modatrend", fiyat: 165, puan: 4.5, stok: 18 },
    ],
  },
  {
    id: "ahsap-cerceve",
    urun: "Ahşap Oyma Çerçeve",
    img: U("1522708323590-d24dbb6b0267"),
    renk: "#8B5A2B",
    satıcılar: [
      { magaza: "Usta Oymacı", pi: "ustaoymaci", fiyat: 75, puan: 4.6, stok: 2, seninMi: true },
      { magaza: "Marangoz Mehmet", pi: "marangozmehmet", fiyat: 69, puan: 4.7, stok: 25 },
      { magaza: "Anatolia Home", pi: "anatoliahome", fiyat: 84, puan: 4.4, stok: 31 },
    ],
  },
  {
    id: "kulaklik",
    urun: "Wireless Bluetooth Kulaklık Pro",
    img: U("1505740420928-5e560c06d30e"),
    renk: "#2563EB",
    satıcılar: [
      { magaza: "TechStore", pi: "techstore", fiyat: 89, puan: 4.9, stok: 120 },
      { magaza: "GamerZone", pi: "gamerzone", fiyat: 84, puan: 4.7, stok: 85 },
      { magaza: "Elektronik Dünyası", pi: "elektronikdunyasi", fiyat: 95, puan: 4.6, stok: 200 },
    ],
  },
  {
    id: "elbise",
    urun: "Kadın Yazlık Çiçek Elbise",
    img: U("1539109136881-3be0616acf4b"),
    renk: "#DB2777",
    satıcılar: [
      { magaza: "FashionHub", pi: "fashionhub", fiyat: 75, puan: 4.8, stok: 64 },
      { magaza: "ModaTrend", pi: "modatrend", fiyat: 69, puan: 4.5, stok: 110 },
      { magaza: "Yazlık Stil", pi: "yazlikstil", fiyat: 82, puan: 4.4, stok: 47 },
    ],
  },
  {
    id: "sneaker",
    urun: "Spor Koşu Ayakkabısı",
    img: U("1542291026-7eec264c27ff"),
    renk: "#DC2626",
    satıcılar: [
      { magaza: "SportZone", pi: "sportzone", fiyat: 125, puan: 4.8, stok: 58 },
      { magaza: "Spor Dünyası", pi: "spordunyasi", fiyat: 119, puan: 4.6, stok: 73 },
      { magaza: "ModaTrend", pi: "modatrend", fiyat: 139, puan: 4.5, stok: 39 },
    ],
  },
  {
    id: "robot-supurge",
    urun: "Robot Süpürge Akıllı Haritalama",
    img: U("1558317374-067fb5f30001"),
    renk: "#0F766E",
    satıcılar: [
      { magaza: "HomeBot", pi: "homebot", fiyat: 299, puan: 4.8, stok: 26 },
      { magaza: "TeknoEv", pi: "teknoev", fiyat: 285, puan: 4.6, stok: 41 },
      { magaza: "TechStore", pi: "techstore", fiyat: 310, puan: 4.7, stok: 33 },
    ],
  },
];

function norm(s: string): string {
  return s.toLocaleLowerCase("tr-TR");
}

export function urunleriBul(sorgu: string): RakipUrun[] {
  const q = norm(sorgu);
  return KATALOG.filter((u) => {
    const ad = norm(u.urun);
    if (q.includes(ad)) return true;
    const kelimeler = ad.split(/[^a-zçğıöşü0-9]+/i).filter((w) => w.length >= 4);
    return kelimeler.length > 0 && kelimeler.every((w) => q.includes(w));
  });
}

export type MagazaAnalizi = {
  magaza: string;
  pi: string;
  urunler: { urun: string; fiyat: number; seninMi?: boolean }[];
  ortalamaPuan: number;
  enUcuzOldugu: string[];
};

export function magazaBul(sorgu: string): MagazaAnalizi | null {
  const q = norm(sorgu);
  const tumSatıcılar = KATALOG.flatMap((u) =>
    u.satıcılar.map((s) => ({ ...s, urun: u.urun, tumSatıcılar: u.satıcılar }))
  );
  const eslesen = tumSatıcılar.find(
    (s) => q.includes(norm(s.magaza)) || q.includes(norm(s.pi))
  );
  if (!eslesen) return null;
  const urunler = tumSatıcılar
    .filter((s) => s.pi === eslesen.pi)
    .map((s) => ({ urun: s.urun, fiyat: s.fiyat, seninMi: s.seninMi }));
  const puanlar = tumSatıcılar.filter((s) => s.pi === eslesen.pi).map((s) => s.puan);
  const ortalamaPuan = puanlar.length
    ? Math.round((puanlar.reduce((a, b) => a + b, 0) / puanlar.length) * 10) / 10
    : 0;
  const enUcuzOldugu = KATALOG.filter((u) => {
    const benim = u.satıcılar.find((s) => s.pi === eslesen.pi);
    if (!benim) return false;
    return u.satıcılar.every((s) => benim.fiyat <= s.fiyat);
  }).map((u) => u.urun);
  return { magaza: eslesen.magaza, pi: eslesen.pi, urunler, ortalamaPuan, enUcuzOldugu };
}

export type RakipAnaliz = {
  urun: RakipUrun;
  seninFiyat: number | null;
  enUcuz: SaticiTeklif;
  fark: number | null; // seninFiyat - enUcuz.fiyat (pozitif: rakip daha ucuz)
  oneri: string;
};

export function analizEt(u: RakipUrun): RakipAnaliz {
  const sirali = [...u.satıcılar].sort((a, b) => a.fiyat - b.fiyat);
  const enUcuz = sirali[0];
  const senin = u.satıcılar.find((s) => s.seninMi) ?? null;
  const seninFiyat = senin ? senin.fiyat : null;
  const fark = seninFiyat != null ? seninFiyat - enUcuz.fiyat : null;
  let oneri: string;
  if (!senin) {
    oneri = `Bu ürünü mağazanda ${enUcuz.fiyat}π civarında sunarsan en ucuzla rekabet edebilirsin.`;
  } else if (fark !== null && fark > 0) {
    oneri = `Rakibin ${enUcuz.magaza} ${fark}π daha ucuz (${enUcuz.fiyat}π). Fiyatı ${enUcuz.fiyat}π yapmayı veya fotoğraf/yorum gücünü öne çıkarmayı düşün.`;
  } else {
    oneri = "Bu üründe en ucuz sensin; konumunu koru, stoğu canlı tut.";
  }
  return { urun: u, seninFiyat, enUcuz, fark, oneri };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

// Fotoğraf baskın rengi + dosya adı ile en yakın ürünleri sıralar
export function rengeGoreBul(
  avg: { r: number; g: number; b: number } | null,
  fileName: string
): RakipUrun[] {
  const fn = norm(fileName || "");
  const scored = KATALOG.map((u) => {
    let skor = 0;
    if (avg) {
      const c = hexToRgb(u.renk);
      const d = Math.sqrt((avg.r - c.r) ** 2 + (avg.g - c.g) ** 2 + (avg.b - c.b) ** 2);
      skor += d;
    }
    const ad = norm(u.urun);
    const kelimeler = ad.split(/[^a-zçğıöşü0-9]+/i).filter((w) => w.length >= 4);
    if (kelimeler.some((w) => fn.includes(w))) skor -= 200;
    return { u, skor };
  }).sort((a, b) => a.skor - b.skor);
  return scored.map((s) => s.u);
}
