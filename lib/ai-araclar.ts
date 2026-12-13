// Asistan araçları (katman 3): demo verisi üzerinde sorgu cevapları.
// Veritabanı aşamasında bu fonksiyonlar gerçek kayıtlara bağlanacak.

export type DemoUrun = { id: number; ad: string; fiyat: number; maliyet: number; stok: number; durum: string };
export type DemoSiparis = {
  id: number;
  urun: string;
  musteri: string;
  adet: number;
  tutar: number;
  durum: string;
  takip?: string;
  not?: string;
};

export const DEMO_URUNLER: DemoUrun[] = [
  { id: 1, ad: "El Dokuma Kilim Yastık", fiyat: 125, maliyet: 70, stok: 8, durum: "aktif" },
  { id: 2, ad: "Seramik Vazo", fiyat: 89, maliyet: 45, stok: 3, durum: "aktif" },
  { id: 3, ad: "El Örgüsü Çanta", fiyat: 160, maliyet: 95, stok: 12, durum: "aktif" },
  { id: 4, ad: "Ahşap Oyma Çerçeve", fiyat: 75, maliyet: 40, stok: 2, durum: "taslak" },
];

export const DEMO_SIPARISLER: DemoSiparis[] = [
  { id: 1001, urun: "El Dokuma Kilim Yastık", musteri: "Mehmet K.", adet: 2, tutar: 250, durum: "Hazırlanıyor", not: "Sarı tonlarda tercih ederim, hediye paketleme lütfen." },
  { id: 1002, urun: "Seramik Vazo", musteri: "Ayşe Y.", adet: 1, tutar: 89, durum: "Kargoda", takip: "1Z999AA10123456784" },
  { id: 1003, urun: "El Örgüsü Çanta", musteri: "Zeynep A.", adet: 1, tutar: 160, durum: "Teslim Edildi" },
];

export function stokDurumu() {
  return {
    urunler: DEMO_URUNLER,
    kritik: DEMO_URUNLER.filter((u) => u.stok < 5),
  };
}

export function siparisBul(no: string | number): DemoSiparis | null {
  const id = parseInt(String(no).replace(/\D/g, ""), 10);
  if (!id) return null;
  return DEMO_SIPARISLER.find((s) => s.id === id) ?? null;
}

export function satisOzeti() {
  return {
    toplamSatis: 94,
    toplamGelir: 11067,
    ortalamaPuan: 4.8,
    goruntulenme: 796,
  };
}

// Muhasebe özeti: gelir, komisyon (%10) ve demo giderlerle net kazanç
export function muhasebeOzeti() {
  const o = satisOzeti();
  const komisyon = Math.round(o.toplamGelir * 0.1);
  const giderler = 540; // demo: kargo ve paketleme gideri
  return {
    ...o,
    komisyon,
    giderler,
    net: o.toplamGelir - komisyon - giderler,
  };
}

export function kargodakiSiparisler(): DemoSiparis[] {
  return DEMO_SIPARISLER.filter((s) => s.durum === "Kargoda");
}

export type DemoYorum = {
  id: string;
  urun: string;
  kullanici: string;
  puan: number;
  yorum: string;
  tarih: string;
  cevaplandi: boolean;
};

export const DEMO_YORUMLAR: DemoYorum[] = [
  { id: "r1", urun: "El Dokuma Kilim Yastık", kullanici: "Mehmet K.", puan: 5, yorum: "Harika kalite! Çok hızlı geldi ve tam istediğim gibi. Kesinlikle tekrar alırım.", tarih: "2024-01-10", cevaplandi: true },
  { id: "r2", urun: "Keten Kırlent Kılıfı", kullanici: "Zeynep A.", puan: 5, yorum: "El işçiliği gerçekten muhteşem. Satıcı da çok yardımsever, teşekkürler.", tarih: "2024-01-05", cevaplandi: false },
  { id: "r3", urun: "El Dokuma Kilim Yastık", kullanici: "Fatma Y.", puan: 4, yorum: "Çok güzel bir ürün, beklentilerimi karşıladı. Tavsiye ederim.", tarih: "2023-12-28", cevaplandi: false },
  { id: "r4", urun: "Seramik Vazo", kullanici: "Ali B.", puan: 5, yorum: "Görüntüsü muhteşem, çok kaliteli.", tarih: "2024-01-12", cevaplandi: true },
  { id: "r5", urun: "Seramik Vazo", kullanici: "Deniz K.", puan: 3, yorum: "Kargo biraz geç geldi, vazo hafif çizik geldi.", tarih: "2024-01-18", cevaplandi: false },
];

export function yorumListesi(): DemoYorum[] {
  return DEMO_YORUMLAR;
}

export function yorumBul(sorgu: string): DemoYorum | null {
  const q = sorgu.toLocaleLowerCase("tr-TR");
  return (
    DEMO_YORUMLAR.find((y) => {
      const urun = y.urun.toLocaleLowerCase("tr-TR");
      const kullanici = y.kullanici.toLocaleLowerCase("tr-TR");
      if (q.includes(urun) || q.includes(kullanici)) return true;
      // Parçalı eşleşme: ürünün belirgin kelimelerinden biri geçiyorsa
      return (
        urun.split(/[^a-zçğıöşü0-9]+/i).some((w) => w.length >= 4 && q.includes(w)) ||
        kullanici.split(/[^a-zçğıöşü0-9]+/i).some((w) => w.length >= 4 && q.includes(w))
      );
    }) ?? null
  );
}

export function cevapBekleyenSayisi(): number {
  return DEMO_YORUMLAR.filter((y) => !y.cevaplandi).length;
}

export function bekleyenSiparisSayisi(): number {
  return DEMO_SIPARISLER.filter((s) => s.durum === "Hazırlanıyor").length;
}

// Dönemsel hesap dökümü (demo kayıtlarla tutarlı, her gün aynı sonucu verir)
export function donemselOzet(gun: number) {
  const adet = Math.min(Math.max(Math.round(gun) || 1, 1), 30);
  const gunler: { etiket: string; satis: number; gelir: number }[] = [];
  let toplamSatis = 0;
  let toplamGelir = 0;
  for (let i = adet - 1; i >= 0; i--) {
    const satis = 3 + ((i * 7 + 3) % 6);
    const gelir = satis * 118 - (i % 3) * 40;
    toplamSatis += satis;
    toplamGelir += gelir;
    gunler.push({ etiket: i === 0 ? "Bugün" : `${i} gün önce`, satis, gelir });
  }
  const komisyon = Math.round((toplamGelir * 0.1) / 1);
  const giderler = adet * 36;
  return { gunler, toplamSatis, toplamGelir, komisyon, giderler, net: toplamGelir - komisyon - giderler };
}

export function hazirlananSiparisler(): DemoSiparis[] {
  return DEMO_SIPARISLER.filter((s) => s.durum === "Hazırlanıyor");
}

// Net kazanç hedefinden satış fiyatı hesabı (komisyon %10)
export function fiyatHesapla(netHedef: number) {
  const fiyat = Math.ceil(netHedef / 0.9);
  return { net: netHedef, fiyat, komisyon: fiyat - netHedef };
}

// Genel mağaza raporu: satış + muhasebe + kâr/zarar + stok + sipariş + yorumlar tek metinde
export function genelRapor() {
  return {
    satis: satisOzeti(),
    muhasebe: muhasebeOzeti(),
    karZarar: karZararOzeti(),
    kritikStok: stokDurumu().kritik,
    bekleyenSiparis: hazirlananSiparisler(),
    cevapsizYorum: DEMO_YORUMLAR.filter((y) => !y.cevaplandi),
  };
}

// Son 7 gün ile önceki 7 günün karşılaştırması (büyüme trendi)
export function donemKarsilastir() {
  const tum = donemselOzet(14);
  const ilk = tum.gunler.slice(0, 7);
  const son = tum.gunler.slice(7);
  const topla = (arr: { satis: number; gelir: number }[]) =>
    arr.reduce((a, g) => ({ satis: a.satis + g.satis, gelir: a.gelir + g.gelir }), { satis: 0, gelir: 0 });
  const onceki = topla(ilk);
  const sonraki = topla(son);
  const farkYuzde = onceki.gelir ? Math.round(((sonraki.gelir - onceki.gelir) / onceki.gelir) * 100) : 0;
  return { oncekiSatis: onceki.satis, oncekiGelir: onceki.gelir, sonrakiSatis: sonraki.satis, sonrakiGelir: sonraki.gelir, farkYuzde };
}

export function raporOzeti() {
  const o = satisOzeti();
  const urunBazli = [
    { ad: "El Dokuma Kilim Yastık", satis: 45, puan: 4.9 },
    { ad: "Seramik Vazo", satis: 23, puan: 4.7 },
    { ad: "El Örgüsü Çanta", satis: 17, puan: 4.8 },
    { ad: "Ahşap Oyma Çerçeve", satis: 9, puan: 4.6 },
  ];
  return { ...o, urunBazli, enCokSatan: urunBazli[0] };
}

// Ürün bazlı satış dağılımı (paneldeki satış adetleriyle aynı)
const SATIS_DAGILIMI: Record<number, number> = { 1: 45, 2: 23, 3: 17, 4: 9 };

// Kâr/zarar özeti: gelir - ürün maliyeti - komisyon (%10) - giderler = net kâr
export function karZararOzeti() {
  const urunler = DEMO_URUNLER.map((u) => {
    const satis = SATIS_DAGILIMI[u.id] ?? 0;
    const gelir = satis * u.fiyat;
    const maliyetToplam = satis * u.maliyet;
    const komisyon = Math.round(gelir * 0.1);
    const net = gelir - maliyetToplam - komisyon;
    return { ...u, satis, gelir, maliyetToplam, komisyon, net, marj: gelir ? Math.round((net / gelir) * 100) : 0 };
  });
  const giderler = 540;
  const toplamGelir = urunler.reduce((s, u) => s + u.gelir, 0);
  const toplamMaliyet = urunler.reduce((s, u) => s + u.maliyetToplam, 0);
  const toplamKomisyon = urunler.reduce((s, u) => s + u.komisyon, 0);
  return {
    urunler,
    toplamGelir,
    toplamMaliyet,
    toplamKomisyon,
    giderler,
    netKar: toplamGelir - toplamMaliyet - toplamKomisyon - giderler,
    enKarli: [...urunler].sort((a, b) => b.net - a.net)[0],
  };
}

// Komisyon takibi: ürün bazlı + son 15 gün
export function komisyonTakibi() {
  const urunler = DEMO_URUNLER.map((u) => {
    const satis = SATIS_DAGILIMI[u.id] ?? 0;
    const gelir = satis * u.fiyat;
    return { ad: u.ad, satis, gelir, komisyon: Math.round(gelir * 0.1) };
  });
  const toplam = urunler.reduce((s, u) => s + u.komisyon, 0);
  const son15 = donemselOzet(15);
  return { urunler, toplam, son15Komisyon: son15.komisyon, son15Gelir: son15.toplamGelir };
}
