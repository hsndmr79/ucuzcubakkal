// Üye asistanının kişisel veri araçları (yalnızca üyeye ait konular: sipariş, kargo, favori, adres, puan, yorum).
// Satıcı paneli verisi (muhasebe/stok/komisyon) burada yoktur; o işler lib/ai-araclar.ts içindedir.
import { DEMO_YORUMLAR } from "@/lib/ai-araclar";

export type UyeSiparis = {
  id: string;
  urun: string;
  adet: number;
  tutar: number;
  durum: string;
  durumAciklama: string;
  takipNo: string | null;
  satici: string;
  tarih: string;
};

export const UYE_SIPARISLER: UyeSiparis[] = [
  { id: "ORD-001", urun: "El Dokuma Kilim Yastık", adet: 2, tutar: 265, durum: "Kargoda", durumAciklama: "Siparişin kargoya verildi, teslimat yolunda.", takipNo: "TR123456789", satici: "Ayşe Hanım Atölyesi", tarih: "28 Şubat 2026" },
  { id: "ORD-002", urun: "Seramik Vazo - Turkuaz", adet: 1, tutar: 104, durum: "Teslim Edildi", durumAciklama: "Siparişin teslim edildi. Dilersen yorum yazabilirsin.", takipNo: "TR987654321", satici: "Çömlek Sanatı", tarih: "20 Şubat 2026" },
  { id: "ORD-003", urun: "Ahşap Tepsi", adet: 1, tutar: 171, durum: "Hazırlanıyor", durumAciklama: "Satıcı siparişini hazırlıyor; kargoya verilince takip numarası görünür.", takipNo: null, satici: "Ahşap Dünyası", tarih: "10 Şubat 2026" },
  { id: "ORD-004", urun: "El Örgüsü Çanta", adet: 1, tutar: 160, durum: "Kargoda", durumAciklama: "Siparişin kargoya verildi, teslimat yolunda.", takipNo: "TR555666777", satici: "El İşleri Atölyesi", tarih: "24 Şubat 2026" },
];

export const UYE_FAVORILER = [
  { id: "1", ad: "El Dokuma Kilim Yastık", satici: "Ayşe Hanım Atölyesi", fiyat: 125 },
  { id: "3", ad: "Seramik Kupa", satici: "Toprak & Ateş", fiyat: 45 },
  { id: "5", ad: "Geleneksel Bakır Tabak", satici: "Bakırcı Mehmet Usta", fiyat: 210 },
];

export const UYE_ADRESLER = [
  { etiket: "Ev", adSoyad: "Ahmet Yılmaz", sehir: "İstanbul", ilce: "Kadıköy", satir: "Moda Cad. No:12 D:5" },
  { etiket: "İş", adSoyad: "Ahmet Yılmaz", sehir: "İstanbul", ilce: "Beşiktaş", satir: "Barbaros Blv. No:44 K:3" },
];

export const UYE_PUAN = 1250;
export const UYE_AKTIF_KUPON = 2;

export const UYE_KUPONLAR = [
  { kod: "PI10", aciklama: "3 ürün alana %10 Pi indirimi" },
  { kod: "UCUZ1", aciklama: "İlk siparişe ücretsiz kargo" },
];

// Favorilerde fiyat düşüşü alarmları (demo takip)
export const UYE_FIYAT_ALARMLARI = [
  { urun: "Geleneksel Bakır Tabak", eski: 210, yeni: 180 },
  { urun: "Seramik Kupa", eski: 45, yeni: 39 },
];

// Favorilerin son 30 günlük fiyat geçmişi (demo seri, π)
export const UYE_FIYAT_GECMISI: Record<string, number[]> = {
  "Geleneksel Bakır Tabak": [210, 205, 210, 198, 195, 190, 195, 188, 185, 180],
  "Seramik Kupa": [45, 45, 44, 45, 42, 40, 41, 39],
};

// Uzun süredir bekleyen sepet (demo) — 3 günden uzun bekleyen sepete Umay kupon önerir
export const UYE_SEPET_BEKLEME = { urunSayisi: 2, gunSayisi: 4, kuponKodu: "SEPET5" };

// Son 30 günün indirim bildirim geçmişi (demo)
export const UYE_INDIRIM_GECMISI = [
  { urun: "Geleneksel Bakır Tabak", eski: 210, yeni: 198, tarih: "10 gün önce", gun: 15 },
  { urun: "Seramik Kupa", eski: 45, yeni: 42, tarih: "7 gün önce", gun: 3 },
  { urun: "El Dokuma Kilim Yastık", eski: 135, yeni: 125, tarih: "4 gün önce", gun: 11 },
  { urun: "Geleneksel Bakır Tabak", eski: 198, yeni: 180, tarih: "2 gün önce", gun: 15 },
];

// Akıllı alarmlar: geçmiş düşüş günlerinden öğrenir, düşüşten 1 gün önce haber verir
export type UyeAkilliAlarm = { urun: string; tetikGun: number; medyanGun: number };
export const UYE_AKILLI_ALARMLAR: UyeAkilliAlarm[] = [];
let UYE_SON_AKILLI_URUN: UyeAkilliAlarm | null = null;

// Alışveriş listesi için demo gıda kataloğu (ürün başına birden çok satıcı)
export const UYE_GIDA_KATALOGU: Array<{ ad: string; ara: string; satıcılar: Array<{ magaza: string; fiyat: number }> }> = [
  { ad: "Ekmek", ara: "ekmek", satıcılar: [{ magaza: "Fırıncı Ahmet", fiyat: 12 }, { magaza: "Bakkal Hasan", fiyat: 14 }] },
  { ad: "Süt", ara: "süt", satıcılar: [{ magaza: "Günlük Sütçü", fiyat: 28 }, { magaza: "Marketçi Ali", fiyat: 31 }] },
  { ad: "Yumurta (10'lu)", ara: "yumurta", satıcılar: [{ magaza: "Köy Ürünleri", fiyat: 65 }, { magaza: "Marketçi Ali", fiyat: 69 }] },
  { ad: "Peynir", ara: "peynir", satıcılar: [{ magaza: "Köy Ürünleri", fiyat: 140 }, { magaza: "Şarküteri", fiyat: 155 }] },
  { ad: "Bal", ara: "bal", satıcılar: [{ magaza: "Arıcı Dede", fiyat: 180 }, { magaza: "Köy Ürünleri", fiyat: 195 }] },
  { ad: "Tereyağı", ara: "tereyağı", satıcılar: [{ magaza: "Köy Ürünleri", fiyat: 150 }, { magaza: "Marketçi Ali", fiyat: 162 }] },
  { ad: "Zeytinyağı", ara: "zeytinyağı", satıcılar: [{ magaza: "Ege Zeytinyağı", fiyat: 220 }, { magaza: "Şarküteri", fiyat: 238 }] },
  { ad: "Çay", ara: "çay", satıcılar: [{ magaza: "Çaycı Amca", fiyat: 90 }, { magaza: "Bakkal Hasan", fiyat: 96 }] },
];
let UYE_SON_ALISVERIS: typeof UYE_GIDA_KATALOGU = [];

// Sepetteki demo ürünler (toplam + kupon karşılaştırması için)
export const UYE_SEPET_DEMO = [
  { ad: "Geleneksel Bakır Tabak", fiyat: 180 },
  { ad: "Seramik Kupa", fiyat: 39 },
  { ad: "El Dokuma Kilim Yastık", fiyat: 125 },
];

// Özel günler (doğum günü vb.) — sohbetten eklenebilir
export type UyeOzelGun = { kisi: string; gun: number; ay: number; etiket: string };
export const UYE_OZEL_GUNLER: UyeOzelGun[] = [];

// Açılan iadeler (tek dokunuş iade / iade takip kartı için)
export type UyeIade = { siparisId: string; urun: string; adim: number };
export const UYE_IADELER: Record<string, UyeIade> = {
  "IADE-002": { siparisId: "ORD-002", urun: "Seramik Vazo - Turkuaz", adim: 1 },
};

// Umay hatırlatıcıları (demo; sohbetten eklenebilir)
export type UyeHatirlatici = { metin: string; hedefISO: string; etiket: string };
const yarinAksam = new Date();
yarinAksam.setDate(yarinAksam.getDate() + 1);
yarinAksam.setHours(20, 0, 0, 0);
const yirmiDakikaOnce = new Date(Date.now() - 20 * 60000);
export const UYE_HATIRLATICILAR: UyeHatirlatici[] = [
  { metin: "Kargomu kontrol et", hedefISO: yarinAksam.toISOString(), etiket: "Yarın 20:00" },
  { metin: "Kargomu tekrar kontrol et", hedefISO: yirmiDakikaOnce.toISOString(), etiket: hatirlaticiEtiketi(yirmiDakikaOnce) },
];

export const TR_GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

export function gunAdi(d: Date): string {
  return TR_GUNLER[d.getDay()];
}

export function tahminiTeslimTarihi(s: UyeSiparis): Date {
  const d = new Date();
  d.setDate(d.getDate() + (s.durum === "Kargoda" ? 2 : 4));
  return d;
}

export function hatirlaticiKalanMetni(hedefISO: string): string {
  const ms = new Date(hedefISO).getTime() - Date.now();
  if (ms <= 0) return "zamanı geldi";
  const saat = Math.round(ms / 3600000);
  if (saat < 1) return "1 saatten kısa süre kaldı";
  if (saat < 24) return `yaklaşık ${saat} saat sonra`;
  return `yaklaşık ${Math.round(saat / 24)} gün sonra`;
}

export function hatirlaticiEtiketi(d: Date): string {
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ayniGun = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const bugun = new Date();
  const yarin = new Date();
  yarin.setDate(yarin.getDate() + 1);
  if (ayniGun(d, bugun)) return `Bugün ${hh}:${mm}`;
  if (ayniGun(d, yarin)) return `Yarın ${hh}:${mm}`;
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")} ${hh}:${mm}`;
}

export const TR_AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

// Özel güne kalan gün sayısı (geçtiyse gelecek yıla sarar)
export function ozelGunKalanGun(og: { gun: number; ay: number }): number {
  const simdi = new Date();
  const bugun = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate());
  let hedef = new Date(simdi.getFullYear(), og.ay - 1, og.gun);
  if (hedef.getTime() < bugun.getTime()) hedef = new Date(simdi.getFullYear() + 1, og.ay - 1, og.gun);
  return Math.round((hedef.getTime() - bugun.getTime()) / 86400000);
}

// Uyarı merkezi: zamanı gelmiş hatırlatıcılar + uzun bekleyen sepet
export function uyeUyariSayisi(): number {
  const due = UYE_HATIRLATICILAR.filter((h) => new Date(h.hedefISO).getTime() <= Date.now()).length;
  return due + (UYE_SEPET_BEKLEME.gunSayisi >= 3 ? 1 : 0);
}

// Umay'ın haftalık mektubu satırları (panel kartı + sohbet cevabı ortak kullanır)
export function uyeHaftalikMektup(): string[] {
  const son2 = UYE_SIPARISLER.slice(-2);
  const toplam = son2.reduce((t, s) => t + s.tutar, 0);
  const puan = Math.round(toplam * 1.25);
  return [
    `Bu hafta ${son2.length} sipariş verdin, toplam ${toplam}π harcadın.`,
    `Karşılığında +${puan} puan kazandın; bakiyen ${UYE_PUAN.toLocaleString("tr-TR")} puan (Gümüş seviye, Altın'a 1.750 kaldı).`,
    `${UYE_FIYAT_ALARMLARI.length} favori ürününde indirimi senin için yakaladık.`,
    `Aktif kuponların: ${UYE_KUPONLAR.map((k) => k.kod).join(", ")}${UYE_SEPET_BEKLEME.gunSayisi >= 3 ? ` ve sepet kuponun ${UYE_SEPET_BEKLEME.kuponKodu}` : ""}.`,
  ];
}

// Üye paneli açılışında Umay'ın söyleyeceği günlük özet satırları (proaktif brifing)
export function uyeGunlukOzet(): string[] {
  const satirlar: string[] = [];
  const aktif = UYE_SIPARISLER.filter((s) => s.durum === "Kargoda" || s.durum === "Hazırlanıyor");
  const kargoda = UYE_SIPARISLER.filter((s) => s.durum === "Kargoda");
  if (aktif.length) satirlar.push(`${aktif.length} aktif siparişin var (${kargoda.length} kargoda)`);
  const teslim = UYE_SIPARISLER.filter((s) => s.durum === "Teslim Edildi");
  if (teslim.length) {
    const son = teslim[teslim.length - 1];
    const yorumVarMi = UYE_YORUMLARIM.some((y) => y.urun === son.urun || son.urun.includes(y.urun));
    satirlar.push(
      yorumVarMi
        ? `${son.id} teslim edildi — yorumun için teşekkürler`
        : `${son.id} teslim edildi — yorum yazarsan 20 puan kazanırsın`
    );
  }
  if (UYE_FIYAT_ALARMLARI.length) satirlar.push(`${UYE_FIYAT_ALARMLARI.length} favori ürününde indirim var`);
  if (UYE_SEPET_BEKLEME.gunSayisi >= 3) {
    satirlar.push(`Sepetinde ${UYE_SEPET_BEKLEME.urunSayisi} ürün ${UYE_SEPET_BEKLEME.gunSayisi} gündür bekliyor — ${UYE_SEPET_BEKLEME.kuponKodu} kuponun hazır`);
  }
  const dueHatirlatici = UYE_HATIRLATICILAR.find((h) => new Date(h.hedefISO).getTime() <= Date.now());
  if (dueHatirlatici) {
    satirlar.push(`Uyarı: ${dueHatirlatici.metin} — zamanı geldi`);
  } else if (UYE_HATIRLATICILAR.length) {
    const enYakin = UYE_HATIRLATICILAR[0];
    satirlar.push(`Hatırlatıcın: ${enYakin.etiket} — ${enYakin.metin} (${hatirlaticiKalanMetni(enYakin.hedefISO)})`);
  }
  const yakinOzelGun = UYE_OZEL_GUNLER.find((o) => ozelGunKalanGun(o) <= 3);
  if (yakinOzelGun) {
    satirlar.push(`${yakinOzelGun.kisi} doğum günü ${ozelGunKalanGun(yakinOzelGun)} gün kaldı — hediye bakmaya ne dersin?`);
  }
  const yakinAkilli = UYE_AKILLI_ALARMLAR.find((a) => {
    const bugun = new Date().getDate();
    return a.tetikGun === bugun || a.tetikGun === bugun + 1;
  });
  if (yakinAkilli) satirlar.push(`Akıllı alarm: ${yakinAkilli.urun} için kontrol günü yakın`);
  satirlar.push(`Aktif kuponların hazır: ${UYE_KUPONLAR.map((k) => k.kod).join(", ")}`);
  return satirlar;
}

export const UYE_YORUMLARIM = [
  { urun: "El Dokuma Kilim Yastık", puan: 5, metin: "Harika kalite, tam beklediğim gibi geldi. Teşekkürler!", tarih: "1 Mart 2026" },
  { urun: "Seramik Vazo - Turkuaz", puan: 4, metin: "Güzel ürün, kargo biraz uzun sürdü ama değdi.", tarih: "20 Şubat 2026" },
];

export const UYE_KARGODA_SAYI = UYE_SIPARISLER.filter((s) => s.durum === "Kargoda" || s.durum === "Hazırlanıyor").length;

function siparisSatiri(s: UyeSiparis): string {
  return `• ${s.id} ${s.urun} (${s.adet} adet, ${s.tutar}π) — ${s.durum}${s.takipNo ? ` • takip: ${s.takipNo}` : ""}`;
}

// İade takip kartı metni (adım işaretleriyle)
function iadeKarti(ref: string): string {
  const kayit = UYE_IADELER[ref];
  const sip = UYE_SIPARISLER.find((x) => x.id === kayit.siparisId);
  const adimlar = [
    "Talep açıldı",
    `Ürünü geri gönder (satıcı: ${sip?.satici ?? ""})`,
    "Satıcı kontrolü",
    `Ücret iadesi${sip ? ` (${sip.tutar}π Pi)` : ""}`,
  ];
  return (
    `İade takibi — ${ref} (${kayit.siparisId} — ${kayit.urun}):\n` +
    adimlar.map((a, i) => `${i + 1 <= kayit.adim ? "✓" : "○"} ${i + 1}) ${a}`).join("\n") +
    `\nŞu an ${kayit.adim}. adımdasın. Süreç bitince ücretin Pi olarak hesabına döner.`
  );
}

function iadeRefBul(soruNorm: string): string | null {
  const m = soruNorm.match(/iade[- ]?(\d+)/);
  if (m) return `IADE-${m[1].padStart(3, "0")}`;
  return Object.keys(UYE_IADELER)[0] ?? null;
}

export function uyeSiparisBul(sorgu: string): UyeSiparis | null {
  const m = sorgu.match(/(?:ord|ub)[-\s]?(\d+)/i) || sorgu.match(/(\d{3,})/);
  if (!m) return null;
  const no = m[1].replace(/^0+/, "") || "0";
  return (
    UYE_SIPARISLER.find((s) => s.id.replace(/\D/g, "").replace(/^0+/, "") === no) ??
    (m[0].toLocaleLowerCase("tr-TR").includes("ord") ? null : null)
  );
}

export function uyeAracCevabi(soruNorm: string): string | null {
  // Tek dokunuş iade: onay + sipariş numarası gelince talebi doğrudan aç
  if (/iade/.test(soruNorm) && /başlat/.test(soruNorm) && /(onay|evet)/.test(soruNorm)) {
    const s = uyeSiparisBul(soruNorm);
    if (s) {
      UYE_IADELER[`IADE-${s.id.replace(/\D/g, "")}`] = { siparisId: s.id, urun: s.urun, adim: 1 };
      return `İade talebin açıldı: ${s.id} (${s.urun}) için iade başlatıldı. Referans: IADE-${s.id.replace(/\D/g, "")}. Ürünü satıcının (${s.satici}) verdiği kargo ile gönder; kontrol sonrası ${s.tutar}π ödemen Pi olarak hesabına döner. Talebi Profil > Siparişler bölümünden takip edebilirsin.`;
    }
    return "İade talebini açmak için sipariş numarasını yazabilir misin? (örn. ORD-002)";
  }

  // Hazır yorum taslağını tek dokunuşla kaydetme (onaylı)
  if (/(yorumu kaydet|yorumu gönder|taslağı kaydet)/.test(soruNorm) && /(onay|evet)/.test(soruNorm)) {
    const s = uyeSiparisBul(soruNorm) ?? UYE_SIPARISLER.find((x) => x.durum === "Teslim Edildi");
    return `Yorumun kaydedildi${s ? ` (${s.id} — ${s.urun})` : ""}. +20 puan Bakkal hesabına eklendi, toplam puanın ${UYE_PUAN + 20}. Teşekkürler! Yorumlarını Profil > Yorumlar bölümünde görebilirsin.`;
  }

  // İade adım ilerletme 1: "ürünü gönderdim"
  if (/ürünü gönderdim|geri gönderdim|kargoya verdim/.test(soruNorm)) {
    const ref = iadeRefBul(soruNorm);
    const kayit = ref ? UYE_IADELER[ref] : undefined;
    if (!ref || !kayit) return "İlerleteceğim açık iade talebin yok. Önce 'İademi başlatmak istiyorum' diyebilirsin.";
    if (kayit.adim >= 2) return `Bu adım zaten tamamlandı.\n${iadeKarti(ref)}`;
    kayit.adim = 2;
    return `2. adım tamamlandı: Ürün geri gönderildi olarak işaretlendi.\n${iadeKarti(ref)}`;
  }

  // İade adım ilerletme 2: satıcı kontrolü
  if (/satıcı kontrol etti|kontrol tamamlandı|satıcı onayladı/.test(soruNorm)) {
    const ref = iadeRefBul(soruNorm);
    const kayit = ref ? UYE_IADELER[ref] : undefined;
    if (!ref || !kayit) return "İlerleteceğim açık iade talebin yok.";
    if (kayit.adim >= 3) return `Bu adım zaten tamamlandı.\n${iadeKarti(ref)}`;
    kayit.adim = 3;
    return `3. adım tamamlandı: Satıcı kontrolü bitti. Sırada ücret iadesi var; tutar Pi olarak hesabına dönecek.\n${iadeKarti(ref)}`;
  }

  // Akıllı alarmlarım listesi
  if (/akıllı alarmlarım/.test(soruNorm)) {
    if (!UYE_AKILLI_ALARMLAR.length) return "Kurulu akıllı alarmın yok. Bir ürünün düşüş gününü sorup 'akıllı alarmı kur' diyebilirsin.";
    return (
      "Akıllı alarmların:\n" +
      UYE_AKILLI_ALARMLAR.map((a) => `• ${a.urun} — her ayın ${a.tetikGun}'ünde kontrol (geçmiş düşüşler ayın ${a.medyanGun}'i civarındaydı)`).join("\n")
    );
  }

  // Akıllı alarm kurma (onaylı)
  if (/akıllı alarmı kur|akıllı alarm kur/.test(soruNorm)) {
    const hedef = UYE_SON_AKILLI_URUN ?? { urun: "Geleneksel Bakır Tabak", tetikGun: 14, medyanGun: 15 };
    if (!UYE_AKILLI_ALARMLAR.some((a) => a.urun === hedef.urun)) UYE_AKILLI_ALARMLAR.push(hedef);
    return `Akıllı alarmın kuruldu: ${hedef.urun} her ayın ${hedef.tetikGun}'ünde kontrol edilecek (geçmiş düşüşler ayın ${hedef.medyanGun}'i civarındaydı). O gün fiyat düşmüşse haber veririm.`;
  }

  // Akıllı alarm: fiyat düşüş düzenini geçmişten öğrenme
  if (/akıllı alarm|genelde.*düş|hangi tarihte düş/.test(soruNorm)) {
    const adayUrunler = [...new Set(UYE_INDIRIM_GECMISI.map((g) => g.urun))];
    const urunAdi =
      adayUrunler.find((u) => {
        const k = u.toLocaleLowerCase("tr-TR");
        const son = k.split(" ").pop() ?? "";
        return soruNorm.includes(k) || soruNorm.includes(son.slice(0, 4));
      }) ?? "Geleneksel Bakır Tabak";
    const liste = UYE_INDIRIM_GECMISI.filter((g) => g.urun === urunAdi);
    const gunler = liste.map((g) => g.gun).sort((a, b) => a - b);
    const medyan = gunler[Math.floor(gunler.length / 2)] ?? 15;
    const tetik = Math.max(1, medyan - 1);
    UYE_SON_AKILLI_URUN = { urun: urunAdi, tetikGun: tetik, medyanGun: medyan };
    return (
      `${urunAdi} için son ${liste.length} düşüş hep ayın ${medyan}'i civarında olmuş ` +
      `(düşüşler: ${liste.map((g) => `${g.eski}π → ${g.yeni}π (ayın ${g.gun}'i)`).join(", ")}). ` +
      `Akıllı alarm kurayım mı? Kurarsam her ayın ${tetik}'ünde fiyatı kontrol edip düşüş varsa haber veririm; "Evet, akıllı alarmı kur" demen yeterli.`
    );
  }

  // Alışveriş listesi: ürünleri katalogdan bul, en ucuz satıcıyı eşleştir
  if (/listeyi sepete|sepete ekle.*liste|liste.*sepete ekle/.test(soruNorm)) {
    const liste = UYE_SON_ALISVERIS.length
      ? UYE_SON_ALISVERIS
      : UYE_GIDA_KATALOGU.filter((u) => ["ekmek", "süt", "yumurta"].includes(u.ara));
    const toplam = liste.reduce((t, u) => t + Math.min(...u.satıcılar.map((s) => s.fiyat)), 0);
    return `Listen sepete eklendi: ${liste.length} ürün, toplam ${toplam}π. Ödemeye geçmek için Sepet sayfasını açabilirsin; Pi ile tek seferde ödersin.`;
  }
  if (/liste yap|alışveriş listesi/.test(soruNorm)) {
    const secilen = UYE_GIDA_KATALOGU.filter((u) => soruNorm.includes(u.ara));
    const liste = secilen.length ? secilen : UYE_GIDA_KATALOGU.filter((u) => ["ekmek", "süt", "yumurta"].includes(u.ara));
    UYE_SON_ALISVERIS = liste;
    const toplam = liste.reduce((t, u) => t + Math.min(...u.satıcılar.map((s) => s.fiyat)), 0);
    return (
      "Alışveriş listen:\n" +
      liste
        .map((u) => {
          const en = u.satıcılar.reduce((a, b) => (a.fiyat <= b.fiyat ? a : b));
          return `• ${u.ad} — en ucuz ${en.fiyat}π (${en.magaza})`;
        })
        .join("\n") +
      `\nToplam (en ucuz satıcılarla): ${toplam}π\nİstersen "Listeyi sepete ekle" diyebilirsin; tek seferde sepete eklerim.`
    );
  }

  // İade takip kartı (açılan iadenin adım adım durumu)
  if (/iade takip|iade durum|iade-?\d+/.test(soruNorm)) {
    const m = soruNorm.match(/iade[- ]?(\d+)/);
    const ref = m ? `IADE-${m[1].padStart(3, "0")}` : Object.keys(UYE_IADELER)[0];
    const kayit = ref ? UYE_IADELER[ref] : undefined;
    if (!ref || !kayit) return "Takip edeceğim açık iade talebin yok. İade başlatmak istersen 'İademi başlatmak istiyorum' diyebilirsin.";
    void kayit;
    return iadeKarti(ref);
  }

  // Özel gün (doğum günü) kaydı — yakınsa hediye + kupon önerisi
  if (/doğum günü|özel gün/.test(soruNorm) && !/özel günlerim|doğum günlerim/.test(soruNorm)) {
    const noktali = soruNorm.match(/(\d{1,2})[./](\d{1,2})/);
    const ayM = soruNorm.match(/(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)/);
    let gun = 0;
    let ay = 0;
    if (noktali) {
      gun = parseInt(noktali[1], 10);
      ay = parseInt(noktali[2], 10);
    } else if (ayM) {
      ay = TR_AYLAR.findIndex((a) => a.toLocaleLowerCase("tr-TR") === ayM[1]) + 1;
      const gunM = soruNorm.match(/(\d{1,2})(?=[\s.,]|$)/);
      gun = gunM ? parseInt(gunM[1], 10) : 0;
    }
    if (gun >= 1 && gun <= 31 && ay >= 1 && ay <= 12) {
      const kisi = /annem/.test(soruNorm)
        ? "Annem"
        : /babam/.test(soruNorm)
          ? "Babam"
          : /eşim/.test(soruNorm)
            ? "Eşim"
            : /kardeşim/.test(soruNorm)
              ? "Kardeşim"
              : /arkadaşım/.test(soruNorm)
                ? "Arkadaşım"
                : "Yakınım";
      const yeni: UyeOzelGun = { kisi, gun, ay, etiket: `${gun} ${TR_AYLAR[ay - 1]}` };
      UYE_OZEL_GUNLER.push(yeni);
      const kalan = ozelGunKalanGun(yeni);
      return (
        `Özel gün kaydedildi: ${kisi} doğum günü ${yeni.etiket} — ${kalan} gün kaldı.` +
        (kalan <= 3
          ? ` Yaklaşıyor! İstersen bütçeni söyle, sana hediye + kupon önerisi hazırlayayım (örn. "100π bütçeyle hediye öner").`
          : ` 3 gün kala hediye için hatırlatırım.`)
      );
    }
    return "Doğum gününün tarihini gün ve ay olarak yazar mısın? (örn. 'Annemin doğum günü 14 Mart')";
  }

  // Özel günlerim listesi
  if (/özel günlerim|doğum günlerim|özel gün listesi/.test(soruNorm)) {
    if (!UYE_OZEL_GUNLER.length) return "Kayıtlı özel günün yok. 'Annemin doğum günü 14 Mart' gibi söyleyebilirsin.";
    return (
      "Özel günlerin:\n" +
      UYE_OZEL_GUNLER.map((o) => `• ${o.kisi} doğum günü: ${o.etiket} (${ozelGunKalanGun(o)} gün kaldı)`).join("\n") +
      "\nYaklaşan özel gün için hediye önerisi istersen bütçeni söylemen yeterli."
    );
  }

  // Tekrar alışveriş / yenileme zamanı tahmini
  if (/ne zaman yenile|yenileme zamanı|bitmek üzere|tekrar alma zamanı|yenilemeliyim/.test(soruNorm)) {
    const ayFarki = (tarih: string) => {
      const p = tarih.split(" ");
      const ay = TR_AYLAR.findIndex((a) => a.toLocaleLowerCase("tr-TR") === (p[1] ?? "").toLocaleLowerCase("tr-TR"));
      if (ay < 0) return 0;
      const simdi = new Date();
      return Math.max(0, (simdi.getFullYear() - parseInt(p[2] ?? "2026", 10)) * 12 + (simdi.getMonth() - ay));
    };
    const adayObj = uyeSiparisBul(soruNorm) ?? [...UYE_SIPARISLER].sort((a, b) => ayFarki(b.tarih) - ayFarki(a.tarih))[0];
    const ay = ayFarki(adayObj.tarih);
    const indirim = UYE_FIYAT_ALARMLARI.find((a) => a.urun === adayObj.urun);
    return (
      `${adayObj.urun} — ${adayObj.tarih} tarihinde aldın, yaklaşık ${ay} ay geçti. Yenileme zamanı geldi; aynı ürünü favorilerinden tek dokunuşla sepete ekleyebilirsin.` +
      (indirim ? ` Üstelik fiyat alarmında: ${indirim.eski}π → ${indirim.yeni}π indi.` : "")
    );
  }

  // İndirim bildirim geçmişi raporu
  if (/indirim geçmişi|alarm geçmişi|kaç kez indirim|indirim haberi/.test(soruNorm)) {
    return (
      `Son 30 günde ${UYE_INDIRIM_GECMISI.length} indirim haberi verdim:\n` +
      UYE_INDIRIM_GECMISI.map((g) => `• ${g.urun}: ${g.eski}π → ${g.yeni}π (${g.tarih})`).join("\n") +
      "\nYeni düşüş olursa fiyat alarmın anında haber verir."
    );
  }

  // Sepet toplamı + kupon karşılaştırması (canlı hesap)
  if (/sepet.*(toplam|karşılaştır|tutar)|toplam.*sepet/.test(soruNorm)) {
    const toplam = UYE_SEPET_DEMO.reduce((t, u) => t + u.fiyat, 0);
    const pi10 = Math.round(toplam * 0.9);
    const sepet5 = Math.round(toplam * 0.95);
    const enIyi = pi10 <= sepet5 ? "PI10" : UYE_SEPET_BEKLEME.kuponKodu;
    return (
      `Sepet özetin: ${UYE_SEPET_DEMO.length} ürün — ${UYE_SEPET_DEMO.map((u) => `${u.ad} (${u.fiyat}π)`).join(", ")} = toplam ${toplam}π.\n` +
      `Kuponlarla: PI10 (%10, 3+ ürün) → ${pi10}π • ${UYE_SEPET_BEKLEME.kuponKodu} (%5, bekleyen sepet) → ${sepet5}π.\n` +
      `En avantajlısı ${enIyi} olur; kodu ödeme adımında "Kupon kodu" alanına yazman yeterli.`
    );
  }

  // Uyarı merkezi (zamanı gelenler + indirimler + sepet kuponu)
  if (/uyarılarım|uyarı merkezi/.test(soruNorm)) {
    const parcalar: string[] = [];
    UYE_HATIRLATICILAR.filter((h) => new Date(h.hedefISO).getTime() <= Date.now()).forEach((h) =>
      parcalar.push(`Zamanı gelen hatırlatıcı: ${h.metin} (${h.etiket})`)
    );
    UYE_FIYAT_ALARMLARI.forEach((a) => parcalar.push(`İndirim: ${a.urun} ${a.eski}π → ${a.yeni}π`));
    if (UYE_SEPET_BEKLEME.gunSayisi >= 3) parcalar.push(`Sepet kuponu hazır: ${UYE_SEPET_BEKLEME.kuponKodu} (%5 indirim)`);
    if (!parcalar.length) return "Şu an seni bekleyen uyarın yok; her şey yolunda.";
    return "Uyarıların:\n" + parcalar.map((p) => `• ${p}`).join("\n");
  }

  // Sesli günaydın / günün özetini sesli okuma metni
  if (/sesli günaydın|günaydın mesajı|günün özetini.*oku|sesli.*özet/.test(soruNorm)) {
    return `Günaydın! Bugün senin için özetim şöyle: ${uyeGunlukOzet().join(". ")}. Detay için bana sorabilirsin; ben Umay, hep yanındayım.`;
  }

  // Haftalık mektup (sohbet hâli)
  if (/haftalık mektup|hafta mektubu|haftalık mektubum/.test(soruNorm)) {
    return "Umay'ın haftalık mektubu:\n" + uyeHaftalikMektup().map((s) => `• ${s}`).join("\n");
  }

  // Hazır yorum taslağı önerisi (rozetli yorum asistanı)
  if (/hazır yorum|taslak yorum|yorum öner|yorum hazırl/.test(soruNorm)) {
    const s = uyeSiparisBul(soruNorm) ?? UYE_SIPARISLER.find((x) => x.durum === "Teslim Edildi");
    if (!s) return "Yorum önerebileceğim teslim edilmiş siparişin yok.";
    return (
      `${s.id} (${s.urun}) için hazır yorum taslağım:\n"${s.urun} kalitesi beklentimi karşıladı, kargosu hızlıydı. Satıcıya teşekkürler!" (önerdiğim puan: 5/5)\n` +
      `Beğenirsen "Evet, yorumu kaydet, onaylıyorum" demen yeterli; ben kaydederim ve +20 puan kazanırsın. Metni değiştirmemizi istersen söyle.`
    );
  }

  // Hatırlatıcı ekleme: "Yarın 20:00'de kargomu hatırlat"
  if (/hatırlat/.test(soruNorm) && !/hatırlatıcılarım|hatırlatmalarım/.test(soruNorm)) {
    const m = soruNorm.match(/(\d{1,2})[:.](\d{2})/);
    if (m) {
      const hedef = new Date();
      if (/yarın/.test(soruNorm)) hedef.setDate(hedef.getDate() + 1);
      hedef.setHours(parseInt(m[1], 10), parseInt(m[2], 10), 0, 0);
      if (!/yarın/.test(soruNorm) && hedef.getTime() <= Date.now()) hedef.setDate(hedef.getDate() + 1);
      const konu = /kargo/.test(soruNorm)
        ? "Kargomu kontrol et"
        : /sipariş/.test(soruNorm)
          ? "Siparişimi kontrol et"
          : /puan/.test(soruNorm)
            ? "Puanlarımı kontrol et"
            : "Hatırlatma";
      const etiket = hatirlaticiEtiketi(hedef);
      UYE_HATIRLATICILAR.push({ metin: konu, hedefISO: hedef.toISOString(), etiket });
      return `Hatırlatıcın ayarlandı: ${etiket}'de "${konu}" — ${hatirlaticiKalanMetni(hedef.toISOString())}. "Hatırlatıcılarım neler?" diye sorarsan listelerim, panelde de günün özetinde görünür.`;
    }
  }

  // Hatırlatıcılarım listesi
  if (/hatırlatıcılarım|hatırlatmalarım|hatırlatıcı listesi/.test(soruNorm)) {
    if (!UYE_HATIRLATICILAR.length) return "Kayıtlı hatırlatıcın yok. 'Yarın 20:00'de kargomu hatırlat' gibi söyleyebilirsin.";
    return (
      "Hatırlatıcıların:\n" +
      UYE_HATIRLATICILAR.map((h) => `• ${h.etiket} — ${h.metin} (${hatirlaticiKalanMetni(h.hedefISO)})`).join("\n") +
      "\nYeni hatırlatıcı için saati söylemen yeterli (örn. 'Bugün 18:30'da siparişimi hatırlat')."
    );
  }

  // Fiyat geçmişi (30 günlük seri)
  if (/fiyat geçmiş|30 günlük|fiyat seyri|fiyatı nasıl değişti|fiyat tarihi/.test(soruNorm)) {
    const urunAdi = Object.keys(UYE_FIYAT_GECMISI).find((u) => {
      const k = u.toLocaleLowerCase("tr-TR");
      const parcalar = k.split(" ");
      const sonKelime = parcalar[parcalar.length - 1];
      // "Bakır Tabağın" gibi ekli hâlleri de yakala (son kelimenin köküne bak)
      return soruNorm.includes(k) || soruNorm.includes(sonKelime.slice(0, 4));
    });
    const ad = urunAdi ?? Object.keys(UYE_FIYAT_GECMISI)[0];
    const seri = UYE_FIYAT_GECMISI[ad];
    const ilk = seri[0];
    const son = seri[seri.length - 1];
    const enDusuk = Math.min(...seri);
    return (
      `${ad} son 30 günde: ${seri.map((f) => `${f}π`).join(" → ")}\n` +
      (son < ilk
        ? `Toplam ${ilk - son}π düştü ve şu an 30 günün en düşük fiyatında (${son}π) — almak için iyi zaman. Düşüş devam ederse fiyat alarmın haber verir.`
        : `${ad} için fiyat son dönemde ${son - ilk}π yükseldi (en düşük: ${enDusuk}π); düşüş beklersen alarm kurabilirim.` )
    );
  }

  // Kargo tahmini (hangi gün elimde olur)
  if (/ne zaman gelir|ne zaman elimde|tahmini teslim|kaç gün.*gelir|hangi gün.*elinde|teslim tahmini/.test(soruNorm)) {
    const s = uyeSiparisBul(soruNorm) ?? UYE_SIPARISLER.find((x) => x.durum === "Kargoda");
    if (!s) return "Tahmini teslim hesaplayabileceğim aktif siparişin yok.";
    const gun = tahminiTeslimTarihi(s);
    return `Tahmini teslim: ${s.id} (${s.urun}) ${gunAdi(gun)} günü gibi elinde olur (şu an: ${s.durum}${s.takipNo ? `, takip: ${s.takipNo}` : ""}). Kargo yoğunluğuna göre 1 gün oynama olabilir; adım adım durumu için "kargomu adım adım anlat" diyebilirsin.`;
  }

  // Adım adım kargo anlatımı (sesli takip metni)
  if ((/adım adım/.test(soruNorm) && /(kargo|sipariş|anlat)/.test(soruNorm)) || /sesli anlat.*kargo/.test(soruNorm)) {
    const s = uyeSiparisBul(soruNorm) ?? UYE_SIPARISLER.find((x) => x.durum === "Kargoda");
    if (!s) return "Adım adım anlatabileceğim aktif kargon yok.";
    return (
      `${s.id} kargon adım adım:\n` +
      [
        `Adım 1: Siparişin alındı ve satıcı (${s.satici}) tarafından hazırlandı.`,
        s.takipNo ? `Adım 2: Kargoya verildi, takip numarası ${s.takipNo}.` : "Adım 2: Henüz kargoya verilmedi, satıcı hazırlıyor.",
        `Adım 3: Şu anki durumu "${s.durum}" — ${s.durumAciklama}`,
        `Adım 4: Tahmini teslim ${gunAdi(tahminiTeslimTarihi(s))} günü.`,
      ].join("\n") +
      "\nİstersen balon başlığındaki Sesli Oku düğmesiyle bu cevabı sesli dinleyebilirsin."
    );
  }

  // Haftalık alışveriş özeti
  if (/haftalık öz|haftanın özeti|bu hafta ne kadar|bu hafta.*harcad/.test(soruNorm)) {
    const son2 = UYE_SIPARISLER.slice(-2);
    const toplam = son2.reduce((t, s) => t + s.tutar, 0);
    const puanKazanilan = Math.round(toplam * 1.25);
    const enCok = [...UYE_SIPARISLER].sort((a, b) => b.adet - a.adet || b.tutar - a.tutar)[0];
    return `Haftalık özetin: Son ${son2.length} siparişte toplam ${toplam}π harcadın, karşılığında +${puanKazanilan} puan kazandın (bakiyen ${UYE_PUAN.toLocaleString("tr-TR")} puan, Gümüş seviye). En çok aldığın ürün: ${enCok.urun} (${enCok.adet} adet). Aktif kuponların hazır: ${UYE_KUPONLAR.map((k) => k.kod).join(", ")}.`;
  }

  // Uyumlu / tamamlayıcı ürün önerisi
  if (/birlikte ne|ile ne kullan|uyumlu ürün|tamamlayıcı|yanına ne|beraber ne/.test(soruNorm)) {
    const oneriler = /tepsi/.test(soruNorm)
      ? ["Seramik Kupa — 45π (Toprak & Ateş, favorin)", "Geleneksel Bakır Tabak — 180π (Bakırcı Mehmet Usta, favorin, indirimde)"]
      : /tabak/.test(soruNorm)
        ? ["Seramik Kupa — 45π (Toprak & Ateş, favorin)", "El Dokuma Kilim Yastık — 125π (Ayşe Hanım Atölyesi, favorin)"]
        : UYE_FAVORILER.map((f) => `${f.ad} — ${f.fiyat}π (${f.satici}, favorin)`).slice(0, 3);
    return `Birlikte güzel gidecek ürün önerilerim:\n${oneriler.map((o) => `• ${o}`).join("\n")}\nİstersen favorilerinden tek dokunuşla sepete ekleyebilirsin; PI10 kuponu 3 ürün alımında %10 indirir.`;
  }

  // Komşu tavsiyesi: aynı ürünü alanların ortak sözleri
  if (/alanlar ne|herkes ne demiş|komşu|aynı ürünü alan/.test(soruNorm)) {
    const tumu = [
      ...UYE_YORUMLARIM.map((y) => ({ urun: y.urun, puan: y.puan, yorum: y.metin })),
      ...DEMO_YORUMLAR.filter((d) => !UYE_YORUMLARIM.some((u) => u.metin === d.yorum)).map((d) => ({ urun: d.urun, puan: d.puan, yorum: d.yorum })),
    ];
    const urunAdi = [...new Set(tumu.map((y) => y.urun))].find((u) => soruNorm.includes(u.toLocaleLowerCase("tr-TR")));
    const filtreli = urunAdi ? tumu.filter((y) => y.urun === urunAdi) : [];
    const liste = filtreli.length ? filtreli : tumu;
    const konuSay = (kelimeler: string[]) => liste.filter((y) => kelimeler.some((k) => y.yorum.toLocaleLowerCase("tr-TR").includes(k))).length;
    const parcalar: string[] = [];
    const kargoHizli = konuSay(["hızlı geldi", "kargo hızlı"]);
    if (kargoHizli) parcalar.push(`hızlı kargodan ${kargoHizli} kişi bahsetmiş`);
    const kalite = konuSay(["kalite", "sağlam"]);
    if (kalite) parcalar.push(`kaliteden ${kalite} kişi bahsetmiş`);
    const ovgu = konuSay(["harika", "muhteşem", "güzel", "parlak", "beklentimi karşıladı"]);
    if (ovgu) parcalar.push(`${ovgu} kişi ürünü övmüş`);
    const kargoYavas = konuSay(["geç geldi", "uzun sürdü"]);
    if (kargoYavas) parcalar.push(`${kargoYavas} kişi kargonun biraz uzun sürdüğünü söylemiş`);
    return (
      `${urunAdi ?? "Bu ürünleri"} alanlar en çok şunlardan bahsetmiş${parcalar.length ? `: ${parcalar.join(", ")}` : ""} (${liste.length} yorum).\nÖrnek yorum: "${liste[0]?.yorum ?? ""}"`
    );
  }

  // Sepet kuponu (uzun bekleyen sepet için tek kullanımlık kod)
  if (/sepet.*kupon|kupon.*sepetim|sepetim.*bekliyor|sepet kuponu/.test(soruNorm)) {
    if (UYE_SEPET_BEKLEME.gunSayisi >= 3) {
      return `Sepetinde ${UYE_SEPET_BEKLEME.urunSayisi} ürün ${UYE_SEPET_BEKLEME.gunSayisi} gündür bekliyor. Sana özel kupon hazırladım: ${UYE_SEPET_BEKLEME.kuponKodu} — sepetteki ürünlere %5 indirim. Kodu ödeme adımında "Kupon kodu" alanına yazman yeterli.`;
    }
    return "Sepetinde uzun süredir bekleyen ürün yok; bekleyen sepet olursa sana özel kupon hazırlarım.";
  }

  // İade başlatma isteği: önce anlat, onay bekle
  if (/iade/.test(soruNorm) && /(başlat|istiyorum)/.test(soruNorm) && !/nasıl|nasil/.test(soruNorm)) {
    return (
      "İade başlatmadan önce sana söylemek istedim: İade, teslimden itibaren 14 gün içinde açılabilir (kişiye özel ürünler kapsam dışındadır). " +
      "Adımlar: 1) Profil > Siparişler'de iade edeceğin siparişi aç, 2) İade talebi oluştur ve sebebini yaz, 3) Ürünü satıcının verdiği kargo ile geri gönder, 4) Satıcı kontrol edince ücret Pi olarak hesabına döner. " +
      "Onaylıyor musun? Hangi sipariş için olduğunu söylersen (örn. ORD-002) adım adım ilerleriz."
    );
  }

  // İptal isteği: önce anlat, onay bekle (yalnızca hazırlanan sipariş iptal edilebilir)
  if (/iptal/.test(soruNorm) && !/nasıl|nasil|şart|kosul|koşul|edilebilir mi|edilir mi/.test(soruNorm)) {
    return (
      "Sipariş iptalinden önce sana söylemek istedim: Kargoya verilmiş sipariş iptal edilemez; yalnızca \"Hazırlanıyor\" aşamasındaki sipariş iptal edilebilir. " +
      "ORD-003 (Ahşap Tepsi) şu an hazırlık aşamasında, istersen onu iptal edebiliriz. Onaylıyor musun?"
    );
  }

  // Tek sipariş sorgusu (ORD-001 / numara ile)
  if (/(sipari|kargo|nerede|durum|takip)/.test(soruNorm)) {
    const s = uyeSiparisBul(soruNorm);
    if (s) {
      return (
        `${s.id} numaralı siparişin durumu: ${s.durum}. ${s.durumAciklama}\n` +
        `Ürün: ${s.urun} (${s.adet} adet, ${s.tutar}π), satıcı: ${s.satici}, tarih: ${s.tarih}.` +
        (s.takipNo ? `\nKargo takip numaran: ${s.takipNo} — Profil > Siparişler bölümünden de takip edebilirsin.` : `\nKargo takip numarası henüz oluşmadı.`)
      );
    }
    if (/(?:ord|ub)[-\s]?\d+/i.test(soruNorm)) {
      return "O numarada sipariş bulamadım. Sipariş numaranı kontrol edip tekrar sorabilirsin; Profil > Siparişler bölümünde tüm siparişlerin listelenir.";
    }
  }

  // Toplam harcama (Pi Cüzdanı özeti)
  if (/ne kadar harcadım|toplam harcam|kaç π harcad|harcamam ne/.test(soruNorm)) {
    const toplam = UYE_SIPARISLER.reduce((s, o) => s + o.tutar, 0);
    return `Toplam harcaman: ${toplam}π (${UYE_SIPARISLER.length} sipariş). Aynı özeti üye panelindeki Pi Cüzdanı kartında da görebilirsin. Bakkal puanın bu alışverişlerle ${UYE_PUAN.toLocaleString("tr-TR")} puana ulaştı.`;
  }

  // Teslim edilen siparişlerim
  if (/teslim edilen siparişlerim|teslim edilenler/.test(soruNorm)) {
    const list = UYE_SIPARISLER.filter((s) => s.durum === "Teslim Edildi");
    if (!list.length) return "Teslim edilmiş siparişin görünmüyor.";
    return "Teslim edilen siparişlerin:\n" + list.map(siparisSatiri).join("\n") + "\nBunlar için yorum yazabilirsin; yorum başına 20 puan bonus kazanırsın.";
  }

  // Hazırlanan siparişim
  if (/hazırlanan siparişim|hazırlık aşamasındaki/.test(soruNorm)) {
    const list = UYE_SIPARISLER.filter((s) => s.durum === "Hazırlanıyor");
    if (!list.length) return "Şu an hazırlık aşamasında siparişin yok.";
    return "Hazırlık aşamasındaki siparişlerin:\n" + list.map(siparisSatiri).join("\n") + "\nSatıcı kargoya verince takip numarası burada görünür; istersen bu aşamada iptal de edebilirsin.";
  }

  // Kargom nerede / kargodaki siparişlerim — birden fazla aktif sipariş varsa hepsi listelenir
  if (/kargom nerede|kargodaki sipariş|kargoda olan sipariş|takip numaram|siparişim nerede|siparisim nerede/.test(soruNorm)) {
    const aktif = UYE_SIPARISLER.filter((s) => s.durum === "Kargoda" || s.durum === "Hazırlanıyor");
    const kargoda = UYE_SIPARISLER.filter((s) => s.durum === "Kargoda");
    const liste = /kargodaki|kargoda olan/.test(soruNorm) ? kargoda : aktif;
    if (!liste.length) return "Şu an aktif siparişin görünmüyor.";
    const baslik = liste.length > 1 ? `${liste.length} aktif siparişin var:\n` : "Aktif siparişin:\n";
    return (
      baslik +
      liste.map((s) => `• ${s.id} ${s.urun} — ${s.durum}${s.takipNo ? ` • takip: ${s.takipNo}` : " • takip henüz oluşmadı"}`).join("\n") +
      "\nBelirli bir siparişi sormak için numarasını yazabilirsin (örn. ORD-004). Sipariş detayında aşama göstergesini (Alındı → Hazırlanıyor → Kargoda → Teslim) görebilirsin."
    );
  }

  // Siparişlerim listesi
  if (/siparişlerim|siparişlerimi|siparişlerim nerede|sipariş durumum/.test(soruNorm)) {
    return `${UYE_SIPARISLER.length} siparişin var:\n` + UYE_SIPARISLER.map(siparisSatiri).join("\n") + "\nDetay için sipariş numarasını yazman yeterli (örn. ORD-001).";
  }

  // Favorilerim
  if (/favorilerim|favori ürünlerim|favorilerim nerede/.test(soruNorm)) {
    return (
      `Favorilerinde ${UYE_FAVORILER.length} ürün var:\n` +
      UYE_FAVORILER.map((f) => `• ${f.ad} (${f.satici}) — ${f.fiyat}π`).join("\n") +
      "\nProfil > Favoriler bölümünden tek dokunuşla sepete ekleyebilirsin."
    );
  }

  // Adreslerim
  if (/adreslerim|adresimi|adresim nerede/.test(soruNorm)) {
    return (
      "Kayıtlı adreslerin:\n" +
      UYE_ADRESLER.map((a) => `• ${a.etiket}: ${a.adSoyad}, ${a.ilce}/${a.sehir} — ${a.satir}`).join("\n") +
      "\nAdres eklemek veya düzenlemek için Profil > Adresler bölümünü kullan; varsayılan adresi oradan seçebilirsin."
    );
  }

  // Puan ve kupon
  if (/puanım kaç|puanlarım|bakkal puanım|kaç puanım var|puan seviyem/.test(soruNorm)) {
    return `Bakkal puanın: ${UYE_PUAN.toLocaleString("tr-TR")} puan, seviyen Gümüş (1.000–2.999 puan; alışveriş başına 1,25 puan kazanırsın). Altın seviyeye (3.000 puan) 1.750 puan kaldı. Puan kazanma: her 1π alışveriş = 1 puan, yorum = 20 puan, arkadaş daveti = 50 puan. Puanlarını Puanlar sayfasındaki ödüllerle değiştirebilirsin (örn. 1.000 puan = 35π indirim).`;
  }
  if (/kuponlarım|kuponum|kuponlarım nerede|aktif kupon|kupon kod/.test(soruNorm)) {
    return `Aktif ${UYE_AKTIF_KUPON} kuponun var:\n• PI10 — 3 ürün alana %10 Pi indirimi\n• UCUZ1 — İlk siparişe ücretsiz kargo\nKodu ödeme adımında "Kupon kodu" alanına yazıp Uygula demen yeterli. Yeni kuponları Kampanyalar sayfasından takip edebilirsin.`;
  }

  // Yazdığım yorumlar
  if (/yazdığım yorum|yazdigim yorum|yorumlarım nerede|yorumlarımı/.test(soruNorm)) {
    return (
      "Yazdığın yorumlar:\n" +
      UYE_YORUMLARIM.map((y) => `• ${y.urun} (${y.puan}/5, ${y.tarih}): "${y.metin}"`).join("\n") +
      "\nYorumlarını Profil > Yorumlar bölümünden düzenleyebilir veya silebilirsin."
    );
  }

  // Bildirim ayarlarım (kişisel tercihler)
  if (/bildirim ayarlarım|bildirim tercihlerim|hangi bildirimlerim açık/.test(soruNorm)) {
    return "Bildirim ayarların: Sipariş bildirimi açık, Mesaj bildirimi açık, Kampanya bildirimi kapalı, Haftalık özet kapalı. Değiştirmek için Profil > Ayarlar bölümündeki anahtarları kullanabilirsin.";
  }

  // Yorum yazma rehberi
  if (/yorum yazmak istiyorum|yorum yazacağım|nasıl yorum yazarım|yorum yazmayı/.test(soruNorm)) {
    const teslim = UYE_SIPARISLER.find((s) => s.durum === "Teslim Edildi");
    return `Yorum yazmak için: Profil > Siparişler'de teslim edilmiş siparişi aç${teslim ? ` (örn. ${teslim.id} — ${teslim.urun})` : ""}, "Yorum Yaz" düğmesine dokun, yıldız puanını ve yorumunu yazıp gönder. Yorum başına 20 puan bonus kazanırsın. Yazdığın yorumları Yorumlar sekmesinden düzenleyebilir veya silebilirsin.`;
  }

  // Tekrar sipariş rehberi
  if (/tekrar sipariş|yeniden sipariş ver/.test(soruNorm)) {
    return "Tekrar sipariş vermek için: Profil > Siparişler'de sipariş kartını açıp \"Tekrar Sipariş Ver\" düğmesine dokun; ürünler sepete eklenir. Ayrıca Siparişler sekmesinin altındaki Hızlı Tekrar Sipariş bölümünden geçmiş siparişlerini seçip tek seferde sepete ekleyebilirsin.";
  }

  // Yeni adres ekleme adımları
  if (/yeni adres ekle|adres eklemek istiyorum/.test(soruNorm)) {
    return "Yeni adres eklemek için: Profil > Adresler bölümünde \"Yeni Adres\" düğmesine dokun; etiket (Ev/İş), ad soyad, telefon, şehir, ilçe ve açık adres bilgilerini doldurup Kaydet. Dilersen bu adresi varsayılan teslimat adresi olarak işaretleyebilirsin.";
  }

  // Fiyat alarmı / favorilerde indirim
  if (/fiyat alarm|indirim alarm|indirim var mı|fiyatlar? düştü|fiyatı düştü|ucuzladı mı|favori.*indirim|indirimlerim/.test(soruNorm)) {
    if (!UYE_FIYAT_ALARMLARI.length) return "Favorilerine şu an indirim girmiş ürün yok. Fiyat alarmı kurduğun ürünlerde düşüş olunca haber veririm.";
    return (
      "Favorilerinde indirim var:\n" +
      UYE_FIYAT_ALARMLARI.map((a) => `• ${a.urun}: ${a.eski}π → ${a.yeni}π (favori fiyatından ${a.eski - a.yeni}π ucuz)`).join("\n") +
      "\nStok bitmeden sepete eklemek istersen favorilerinden tek dokunuşla ekleyebilirsin."
    );
  }

  // Kupon önerisi (hangi kupon daha avantajlı)
  if (/hangi kupon|uygun kupon|kupon öner|kuponu kullanmalıyım|en avantajlı kupon/.test(soruNorm)) {
    return (
      "Aktif kuponların ve kullanım önerim:\n" +
      UYE_KUPONLAR.map((k) => `• ${k.kod} — ${k.aciklama}`).join("\n") +
      "\nÖnerim: Sepetinde 3 veya daha fazla ürün varsa PI10 (%10 indirim) daha avantajlı olur; tek ürünlük ilk alışverişte UCUZ1 (ücretsiz kargo) kullanılır. Kodu ödeme adımında \"Kupon kodu\" alanına yazman yeterli."
    );
  }

  // Hediye önerisi (bütçeli)
  if (/hediye (öner|fikir|önerir misin|ne alayım)|hediye ne alayım/.test(soruNorm)) {
    const bM = soruNorm.match(/(\d+)\s*(?:π|pi)/);
    const butce = bM ? parseInt(bM[1], 10) : 300;
    const adaylar = [
      ...UYE_FAVORILER.map((f) => ({ ad: f.ad, fiyat: f.fiyat, satici: f.satici, kaynak: "favorin" })),
      ...UYE_SIPARISLER.map((s) => ({ ad: s.urun, fiyat: Math.round(s.tutar / Math.max(1, s.adet)), satici: s.satici, kaynak: "geçmiş siparişin" })),
    ].filter((a) => a.fiyat <= butce);
    const gorulen = new Set<string>();
    const tekiller = adaylar.filter((a) => { if (gorulen.has(a.ad)) return false; gorulen.add(a.ad); return true; }).slice(0, 4);
    if (!tekiller.length) return `${butce}π bütçenin altında önerebileceğim ürün bulamadım; bütçeyi artırırsan favorilerinden bakayım.`;
    return (
      `${butce}π bütçeyle hediye önerilerim:\n` +
      tekiller.map((a) => `• ${a.ad} — ${a.fiyat}π (${a.satici}, ${a.kaynak})`).join("\n") +
      "\nBeğendiğini favorilerine ekleyip sepetten Pi ile ödeyebilirsin. Kişiyi söylersen (örn. annem için) daha isabetli seçerim."
    );
  }

  // Ürün yorum özeti (duygu/konu özeti)
  if (/yorumları ne diyor|yorum özeti|hakkında yorumlar|bu ürünün yorumları|yorumlar nasıl/.test(soruNorm)) {
    const tumu = [
      ...UYE_YORUMLARIM.map((y) => ({ urun: y.urun, puan: y.puan, yorum: y.metin })),
      ...DEMO_YORUMLAR.filter((d) => !UYE_YORUMLARIM.some((u) => u.metin === d.yorum)).map((d) => ({ urun: d.urun, puan: d.puan, yorum: d.yorum })),
    ];
    const urunAdi = [...new Set(tumu.map((y) => y.urun))].find((u) => soruNorm.includes(u.toLocaleLowerCase("tr-TR")));
    const liste = urunAdi ? tumu.filter((y) => y.urun === urunAdi) : tumu;
    if (!liste.length) return "Bu ürün için henüz yorum bulamadım.";
    const ort = (liste.reduce((s, y) => s + y.puan, 0) / liste.length).toFixed(1).replace(".", ",");
    const konu = (kelimeler: string[]) => liste.filter((y) => kelimeler.some((k) => y.yorum.toLocaleLowerCase("tr-TR").includes(k))).length;
    const kargoKonu = konu(["kargo", "geç geldi", "hızlı geldi"]);
    const kaliteKonu = konu(["kalite", "çizik", "sağlam"]);
    const memnunKonu = konu(["harika", "muhteşem", "güzel", "beklentimi karşıladı", "tekrar alırım"]);
    const ozetParca: string[] = [];
    if (memnunKonu) ozetParca.push(`${memnunKonu} yorumda memnuniyet/övgü var`);
    if (kaliteKonu) ozetParca.push(`${kaliteKonu} yorumda kalite konusu geçiyor`);
    if (kargoKonu) ozetParca.push(`${kargoKonu} yorumda kargo konusu geçiyor`);
    return (
      `${urunAdi ? `${urunAdi} için` : "Ürün yorumlarında"} son durum: ${liste.length} yorum, ortalama puan ${ort}/5.` +
      (ozetParca.length ? `\nÖne çıkanlar: ${ozetParca.join(", ")}.` : "") +
      `\nÖrnek yorum: "${liste[0].yorum}"`
    );
  }

  return null;
}

// İngilizce üye soruları için Umay cevapları (üyenin dili İngilizceyse)
export function uyeAracCevabiEn(soruNorm: string): string | null {
  if (/where is my order|where's my order|order status|track.*order|shipping status|my package/.test(soruNorm)) {
    const aktif = UYE_SIPARISLER.filter((s) => s.durum === "Kargoda" || s.durum === "Hazırlanıyor");
    if (!aktif.length) return "You have no active orders at the moment.";
    return (
      `You have ${aktif.length} active order${aktif.length > 1 ? "s" : ""}:\n` +
      aktif.map((s) => `• ${s.id} ${s.urun} — ${s.durum === "Kargoda" ? "Shipped" : "Preparing"}${s.takipNo ? ` • tracking: ${s.takipNo}` : ""}`).join("\n") +
      "\nAsk me about a specific order by its number (e.g. ORD-001)."
    );
  }
  if (/cancel/.test(soruNorm) && !/how/.test(soruNorm)) {
    return "Before I cancel anything, let me explain: only orders that are still being prepared can be cancelled; shipped orders cannot. Shall I proceed? Tell me the order number (e.g. ORD-003) and I'll walk you through it step by step.";
  }
  if (/refund|return/.test(soruNorm)) {
    return "You can start a return within 14 days of delivery (personalized items are excluded). Steps: 1) Open the order in Profile > Orders, 2) Create a return request with a reason, 3) Ship the item back, 4) Your Pi payment is refunded after the seller's check. Shall I proceed? Tell me the order number.";
  }
  if (/how many points|my points|points balance|my level/.test(soruNorm)) {
    return `Your Bakkal Points balance is ${UYE_PUAN.toLocaleString("tr-TR")} points — Silver level (1,000–2,999). You earn 1.25 points per 1π spent at this level.`;
  }
  if (/favorite/.test(soruNorm)) {
    return `You have ${UYE_FAVORILER.length} favorites:\n` + UYE_FAVORILER.map((f) => `• ${f.ad} (${f.satici}) — ${f.fiyat}π`).join("\n") + "\nYou can add them to your cart from Profile > Favorites.";
  }
  if (/coupon/.test(soruNorm)) {
    return `Your active coupons:\n` + UYE_KUPONLAR.map((k) => `• ${k.kod} — ${k.aciklama}`).join("\n") + "\nEnter the code in the \"Coupon code\" field at checkout.";
  }
  if (/address/.test(soruNorm)) {
    return "Your saved addresses:\n" + UYE_ADRESLER.map((a) => `• ${a.etiket}: ${a.adSoyad}, ${a.ilce}/${a.sehir} — ${a.satir}`).join("\n") + "\nManage them in Profile > Addresses.";
  }
  // Selamlama en sonda: "Hello, I need a refund" gibi karmaşık sorular önce kurallara düşer
  if (/^(hi|hello|hey)\b/.test(soruNorm) || /good (morning|afternoon|evening)/.test(soruNorm)) {
    return "Hello! I'm Umay, your Ucuzcubakkal assistant. How can I help with your orders, shipping, returns, favorites, points or addresses?";
  }
  return null;
}
