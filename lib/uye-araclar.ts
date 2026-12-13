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

  return null;
}
