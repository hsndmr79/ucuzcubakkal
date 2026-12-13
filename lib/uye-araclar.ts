// Üye asistanının kişisel veri araçları (yalnızca üyeye ait konular: sipariş, kargo, favori, adres, puan, yorum).
// Satıcı paneli verisi (muhasebe/stok/komisyon) burada yoktur; o işler lib/ai-araclar.ts içindedir.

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

export const UYE_YORUMLARIM = [
  { urun: "El Dokuma Kilim Yastık", puan: 5, metin: "Harika kalite, tam beklediğim gibi geldi. Teşekkürler!", tarih: "1 Mart 2026" },
  { urun: "Seramik Vazo - Turkuaz", puan: 4, metin: "Güzel ürün, kargo biraz uzun sürdü ama değdi.", tarih: "20 Şubat 2026" },
];

export const UYE_KARGODA_SAYI = UYE_SIPARISLER.filter((s) => s.durum === "Kargoda" || s.durum === "Hazırlanıyor").length;

function siparisSatiri(s: UyeSiparis): string {
  return `• ${s.id} ${s.urun} (${s.adet} adet, ${s.tutar}π) — ${s.durum}${s.takipNo ? ` • takip: ${s.takipNo}` : ""}`;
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
  if (/puanım kaç|puanlarım|bakkal puanım|kaç puanım var/.test(soruNorm)) {
    return `Bakkal puanın: ${UYE_PUAN.toLocaleString("tr-TR")} puan. Puan geçmişini ve seviyeni Puanlar sayfasından görebilirsin; puanlar sonraki alışverişlerde avantaj sağlar.`;
  }
  if (/kuponlarım|kuponum|kuponlarım nerede|aktif kupon/.test(soruNorm)) {
    return `Aktif ${UYE_AKTIF_KUPON} kuponun var. Kuponlarını Kampanyalar sayfasından görebilir, ödeme adımında "Kupon kodu" alanına yazarak uygulayabilirsin.`;
  }

  // Yazdığım yorumlar
  if (/yazdığım yorum|yazdigim yorum|yorumlarım nerede|yorumlarımı/.test(soruNorm)) {
    return (
      "Yazdığın yorumlar:\n" +
      UYE_YORUMLARIM.map((y) => `• ${y.urun} (${y.puan}/5, ${y.tarih}): "${y.metin}"`).join("\n") +
      "\nYorumlarını Profil > Yorumlar bölümünden düzenleyebilir veya silebilirsin."
    );
  }

  return null;
}
