import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";
import { readFileSync, readdirSync, appendFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import {
  stokDurumu,
  siparisBul,
  satisOzeti,
  muhasebeOzeti,
  kargodakiSiparisler,
  yorumListesi,
  yorumBul,
  raporOzeti,
  donemselOzet,
  hazirlananSiparisler,
  fiyatHesapla,
  karZararOzeti,
  komisyonTakibi,
  genelRapor,
  donemKarsilastir,
} from "@/lib/ai-araclar";
import { urunleriBul, magazaBul, analizEt } from "@/lib/rakip-veri";
import { uyeAracCevabi, uyeAracCevabiEn } from "@/lib/uye-araclar";

// Umay bilgi motoru: harici API anahtarı gerektirmeyen, eğitilmiş cevaplar.
// İki ayrı Umay vardır: satıcı Umay'ı (mağaza sahipleri) ve üye Umay'ı (üyeler); görevleri karıştırılmaz.

export function sonKullaniciMetni(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m: any = messages[i];
    if (m?.role !== "user") continue;
    if (typeof m.content === "string") return m.content;
    const parts = Array.isArray(m.parts) ? m.parts : [];
    const text = parts
      .filter((p: any) => p?.type === "text")
      .map((p: any) => p.text || "")
      .join(" ")
      .trim();
    if (text) return text;
  }
  return "";
}

type Kural = { anahtarlar: string[]; cevap: string; rol?: "satici" | "musteri" | "ikisi" };

const KURALLAR: Kural[] = [
  {
    anahtarlar: ["merhaba", "selam", "günaydın", "iyi günler", "iyi akşamlar"],
    cevap:
      "Merhaba! Ben Umay, Ucuzcubakkal asistanınızım. Size nasıl yardımcı olabilirim?",
    rol: "ikisi",
  },
  {
    anahtarlar: ["ürün ekle", "yeni ürün", "ürün nasıl eklenir", "ürün ekleme", "listele"],
    cevap:
      "Yeni ürün eklemek için:\n1. Satıcı panelinde \"Ürünlerim\" sekmesine git\n2. \"Yeni Ürün Ekle\" butonuna tıkla\n3. Ürün adı, açıklama, fiyat (π cinsinden), stok ve kategori bilgilerini doldur\n4. Gerçek ve net bir ürün fotoğrafı yükle (görseli iyi olan ürünler daha çok satar)\n5. Kaydet: \"Aktif\" yaparsan ürün yayına girer, \"Taslak\" bırakırsan gizli kalır",
    rol: "satici",
  },
  {
    anahtarlar: ["fiyat güncelle", "fiyat değiştir", "fiyatı değiştir", "toplu fiyat"],
    cevap:
      "Fiyat güncellemek için Ürünlerim sekmesinde ürün satırındaki fiyata tıklaman yeterli (satır içi düzenleme). Birden çok ürünü aynı anda fiyatlandırmak istersen paneldeki toplu fiyat aracını kullanabilirsin.",
    rol: "satici",
  },
  {
    anahtarlar: ["stok uyarı", "stok uyarisi", "stok bitti", "stok az", "stok güncelle"],
    cevap:
      "Stok 5 adedin altına düşen ürünler için panelde otomatik uyarı çıkar. Stok durumunu Ürünlerim sekmesinden ürün bazında güncelleyebilirsin; stokta olmayan ürünü aktif bırakma, sipariş iptallerine yol açar.",
    rol: "satici",
  },
  {
    anahtarlar: ["sipariş", "siparis", "kargo takip", "kargoda", "teslimat durumu"],
    cevap:
      "Siparişlerin Satıcı Paneli > Siparişler sekmesinde görünür:\n1. Yeni sipariş \"Hazırlanıyor\" olarak gelir\n2. Kargo takip numarasını girip durumu \"Kargoda\" yap\n3. Teslimat tamamlanınca \"Teslim Edildi\" olarak işaretle\nMüşteri tarafında sipariş durumu ve kargo takibi anlık güncellenir.",
    rol: "satici",
  },
  {
    anahtarlar: ["siparişlerim", "siparişim", "sipariş durumu", "kargom nerede", "kargo takibi", "kargom"],
    cevap:
      "Siparişlerini Profil > Siparişlerim bölümünden takip edebilirsin. Kargoya verilen siparişlerde takip numarası sipariş detayında görünür. Teslimat sonrası yorum yazabilirsin.",
    rol: "musteri",
  },
  {
    anahtarlar: ["komisyon", "kesinti", "yüzde kaç", "%10", "platform ücreti"],
    cevap:
      "Platform komisyonu %10'dur. Satış tutarının %90'ı Pi (π) olarak sana aktarılır. Komisyon simülatörüyle panelden kazancını önceden hesaplayabilirsin.",
    rol: "satici",
  },
  {
    anahtarlar: ["pi ile ödeme", "ödeme nasıl", "ödeme pi", "para ne zaman", "kazancım", "tahsilat"],
    cevap:
      "Tüm ödemeler yalnızca Pi (π) ile yapılır. Müşteri Pi Browser üzerinden ödemeyi onaylar; ödeme sunucuda onaylanıp tamamlandığında sipariş oluşur ve tutarın %90'ı (komisyon sonrası) sana π olarak aktarılır.",
    rol: "ikisi",
  },
  {
    anahtarlar: ["xml", "feed"],
    cevap:
      "XML Feed sekmesinden bağlantı ya da dosya ile ürünlerini aktarabilirsin. Zorunlu etiketler:\n<product_name>Ürün Adı</product_name>\n<price_pi>45</price_pi>\n<stock>12</stock>\n<category>Elektronik</category>\nOtomatik güncellemenin sıklığını (saatlik/günlük/haftalık) Yeni XML Feed Ekle penceresinden belirleyebilirsin.",
    rol: "satici",
  },
  {
    anahtarlar: ["satışlarımı nasıl artırabilirim", "satış yükselt", "mağazayı büyüt", "magazayi buyut", "daha çok satmak", "satış artır", "satis artir", "nasıl daha çok satarım"],
    cevap:
      "Mağazayı büyütmek için sırayla şunlara odaklan:\n1. En çok satan ürününde stoğu ve görseli canlı tut (genel raporu isteyebilirsin)\n2. Başlık ve açıklamada anahtar kelimeler kullan, gerçek ve net fotoğraf yükle\n3. Fiyatı komisyonu (%10) hesaba katarak belirle; gerekiyorsa kupon/kampanya aç\n4. Yorumlara hızlı cevap ver; cevapsız yorum bırakma\n5. Siparişleri aynı gün kargoya ver\n6. Haftalık raporla hangi ürünün büyüdüğünü takip et\nİstersen şimdi sana genel rapor, stok ve kâr durumunu çıkarayım.",
    rol: "satici",
  },
  {
    anahtarlar: ["hediye kartı", "hediye karti", "kart bakiyesi"],
    cevap:
      "Hediye kartı bakiyeni Hediye Kartı sayfasından sorgulayabilirsin. Ödeme adımında sepetteki \"Kupon kodu\" alanına hediye kartı kodunu yazıp Uygula demen yeterli; indirim tutarı sipariş özetinde görünür.",
    rol: "musteri",
  },
  {
    anahtarlar: ["fatura", "faturamı indir", "fatura indir"],
    cevap:
      "Faturanı Siparişlerim bölümünden sipariş detayını açarak indirebilirsin. Fatura, sipariş tamamlandıktan sonra kullanılabilir hâle gelir.",
    rol: "musteri",
  },
  {
    anahtarlar: ["bildirimleri kapat", "bildirim ayarları", "bildirim ayarlari", "profil fotoğrafı", "profil fotografi", "profilimi düzenle", "hesabımı sil", "hesabimi sil"],
    cevap:
      "Profil fotoğrafı, ad ve bildirim tercihlerini Profil > Ayarlar bölümünden düzenleyebilirsin. Hesap silme talebi için destek hattımıza (0543 202 78 08) yazman yeterli; talebin değerlendirilip sonuç sana bildirilir.",
    rol: "musteri",
  },
  {
    anahtarlar: ["csv", "toplu aktar", "içe aktar", "ice aktar"],
    cevap:
      "CSV ile toplu aktarım paneldeki içe aktarma aracıyla yapılır: ürün adı, fiyat (π), stok ve kategori sütunlarını içeren dosyayı yüklemen yeterli. Aktarım sonrası ürünleri kontrol edip \"Aktif\" durumuna al.",
    rol: "satici",
  },
  {
    anahtarlar: ["ürünüm görünmüyor", "urunum gorunmuyor", "ürün görünmüyor", "taslakta kaldı", "yayına alamıyorum", "yayina alamiyorum"],
    cevap:
      "Ürünün görünmemesinin en sık sebebi durumunun \"Taslak\" olmasıdır: Ürünlerim sekmesinden ürünü \"Aktif\" yap. \"Beklemede\" durumunda ise admin onayı sürüyor demektir. Kategori ve fiyat bilgilerinin eksiksiz olduğundan da emin ol.",
    rol: "satici",
  },
  {
    anahtarlar: ["vitrin videosu", "mağaza videosu", "vitrin video"],
    cevap:
      "Vitrin videosunu Profil sekmesindeki Vitrin Videosu kartından eklersin. Videoyu yükledikten sonra mağaza sayfanda görünür hâle gelir.",
    rol: "satici",
  },
  {
    anahtarlar: ["mağaza adı", "magaza adi", "logo", "kapak", "tema", "mağaza düzenle", "magaza duzenle"],
    cevap:
      "Mağaza adı, açıklama, kapak fotoğrafı, logo ve tema seçimini Mağaza Düzenle sekmesinden yapabilirsin. Sosyal medya bağlantılarını (Instagram, Facebook, X) da buradan ekleyebilirsin. Mağazan, adının yanında görünen Pi kullanıcı adınla (@kullaniciadi) tanınır.",
    rol: "satici",
  },
  {
    anahtarlar: ["analitik", "istatistik", "satış grafiği", "hedef", "gelir"],
    cevap:
      "Analitik sekmesinde günlük/haftalık/aylık satış grafiğini, toplam gelir ve görüntülenme sayılarını görürsün. Aylık π hedefi belirleyip ilerlemeni paneldeki gösterge kartlarından takip edebilirsin.",
    rol: "satici",
  },
  {
    anahtarlar: ["giriş yapamıyorum", "giris yapamiyorum", "panel girişi", "panel girisi", "şifrem", "sifrem", "e-posta ile giriş"],
    cevap:
      "Panele kayıtlı e-postan ve başvuru sırasında belirlediğin şifre ile giriş yapabilirsin. Şifreni unuttuysan panel giriş ekranından giriş yapmadan önce destek hattımıza yaz: 0543 202 78 08. Hesabın Pi kullanıcı adınla (@kullaniciadi) tanınır.",
    rol: "satici",
  },
  {
    anahtarlar: ["pi kullanıcı", "pi kullanici", "kullanıcı adım", "kullanici adim", "hsndmr16"],
    cevap:
      "Her satıcı Pi kullanıcı adıyla (@kullaniciadi) tanınır. Pi Browser'dan doğrulama yaptığında hesabın otomatik tanınır; mağaza sayfanda da bu adın görünür. Başvuru formunda Pi hesabınla giriş yapman yeterlidir.",
    rol: "ikisi",
  },
  {
    anahtarlar: ["kupon", "kampanya oluştur", "indirim kodu"],
    cevap:
      "Kupon oluşturmak için paneldeki kupon üretici aracını kullanabilirsin. Oluşturduğun kuponlar kampanyalar sayfasında müşterilere görünür; oran ve geçerlilik tarihini sen belirlersin.",
    rol: "satici",
  },
  {
    anahtarlar: ["tatil modu", "profilim", "profil bilgilerim"],
    cevap:
      "Profil sekmesinden ad ve iletişim bilgilerini güncelleyebilir, tatil modunu açıp kapatabilirsin. Tatil modundayken mağazan geçici olarak ziyaretçilere kapalı görünür.",
    rol: "satici",
  },
  {
    anahtarlar: ["iade", "iptal"],
    cevap:
      "Ürün tesliminden itibaren 14 gün içinde iade talep edilebilir; kişiye özel üretilen ürünler bu kapsama girmez. Kargoya verilmemiş siparişler müşteri tarafından iptal edilebilir. İade sürecini Siparişler bölümünden takip edebilirsin.",
    rol: "ikisi",
  },
  {
    anahtarlar: ["kyc", "kimlik doğrulama", "canlılık", "selfie"],
    cevap:
      "Satıcı olmak için KYC doğrulaması gerekir: başvuru adımında canlı selfie testi yapılır ve kimliğin doğrulanır. Doğrulama tamamlanmadan mağaza açılışı onaylanmaz.",
    rol: "satici",
  },
  {
    anahtarlar: ["fotoğraf", "fotograf", "görsel", "resim yükle", "ürün görseli"],
    cevap:
      "Ürün görsellerinde gerçek, net ve aydınlık fotoğraflar kullan. Satıcı panelindeki medya yükleme aracıyla fotoğraflarını ekleyebilirsin; görseli hazırlanan ürünler listede ve aramada daha üstte görünür.",
    rol: "satici",
  },
  {
    anahtarlar: ["favori", "favorilerim"],
    cevap:
      "Favorilerim bölümünde beğendiğin ürünleri listeleyebilir, tek dokunuşla sepete ekleyebilirsin. Kalp simgesine dokunarak ürünleri favorilere ekleyip çıkarabilirsin.",
    rol: "musteri",
  },
  {
    anahtarlar: ["puan", "bakkal puan"],
    cevap:
      "Puanlarım bölümünde alışverişlerinden kazandığın puanları ve geçmişini görürsün. Puanlar sonraki alışverişlerde avantaj sağlayabilir.",
    rol: "musteri",
  },
  {
    anahtarlar: ["adres", "adresim"],
    cevap:
      "Teslimat adreslerini Adreslerim bölümünden ekleyebilir, düzenleyebilir ve varsayılan adresi seçebilirsin. Sipariş öncesi adresinin güncel olduğundan emin ol.",
    rol: "musteri",
  },
  {
    anahtarlar: ["mesaj", "satıcıya sor", "saticiya sor"],
    cevap:
      "Ürün sayfasından veya satıcı mağazasından satıcıya doğrudan mesaj gönderebilirsin. Mesajların Mesajlarım bölümünde toplanır; satıcı cevapları buraya düşer.",
    rol: "musteri",
  },
  {
    anahtarlar: ["güvenli emanet", "emanet sistemi", "escrow"],
    cevap:
      "Güvenli Emanet, ödemenin satıcıya teslim onayından sonra aktarılmasını sağlayan koruma sistemidir: Pi ile ödemen emanete alınır, siparişin teslim edilince tutar satıcıya geçer. Böylece hem sen hem satıcı güvende olur. Detay, Siparişler sekmesinin altındaki Güvenli Emanet bölümünde görünür.",
    rol: "musteri",
  },
  {
    anahtarlar: ["mağazayı takip", "satıcıyı takip", "takip et", "takip ederim", "takip ettiklerim"],
    cevap:
      "Bir mağazayı takip etmek için mağaza sayfasındaki \"Takip Et\" düğmesine dokun. Takip ettiğin mağazaların yeni ürün ve kampanyaları sana gösterilir; mobilde mağaza sayfasının altında sabit Takip Et / Mesaj çubuğu bulunur.",
    rol: "musteri",
  },
  {
    anahtarlar: ["sepetimde ne var", "sepetim nerede", "sepet sayfası"],
    cevap:
      "Sepetindeki ürünleri Sepet sayfasında görebilir, adet ve toplam tutarı (π) kontrol edip Pi ile ödemeye geçebilirsin. Ürün kartlarındaki \"Sepete Ekle\" düğmesiyle ürün eklenir; favorilerinden de tek dokunuşla sepete ekleyebilirsin.",
    rol: "musteri",
  },
  {
    anahtarlar: ["görüş", "forum", "öneri paylaş", "fikrimi paylaş"],
    cevap:
      "Görüş ve önerilerini üye panelindeki Görüş sekmesinden paylaşabilirsin: başlık ve mesaj yazarak yeni konu açabilir, diğer üyelerin konularına katılabilirsin.",
    rol: "musteri",
  },
  {
    anahtarlar: ["bildirimlerim nerede", "bildirim mesaj", "okunmamış bildirim"],
    cevap:
      "Bildirimlerin Bildirimler sayfasında toplanır; sipariş durumu, mesaj ve kampanya bildirimlerini buradan okuyabilirsin. Bildirim tercihlerini Profil > Ayarlar bölümünden açıp kapatabilirsin.",
    rol: "musteri",
  },
  {
    anahtarlar: ["sen kimsin", "yapay zeka", "yapay zekâ", "asistan mısın"],
    cevap:
      "Ben Umay, Ucuzcubakkal'ın yapay zekâ asistanıyım. Üyelerimize sipariş, kargo, iade, favori ve puan konularında; mağaza sahiplerimize ürün, muhasebe, sipariş ve mağaza yönetimi konularında yardımcı olurum.",
    rol: "ikisi",
  },
  {
    anahtarlar: ["canlı destek", "müşteri hizmetleri", "insanla görüş", "yetkili", "şikayet", "destek hattı"],
    cevap:
      "Destek ekibimize 0543 202 78 08 numarasından ulaşabilirsin. Ayrıca Yardım sayfasındaki formu doldurursan ekibimiz sana dönüş yapar.",
    rol: "ikisi",
  },
  {
    anahtarlar: ["teşekkür", "tesekkur", "sağ ol", "sag ol"],
    cevap: "Rica ederim, yardımcı olabildiysem ne mutlu. Başka bir konuda yardıma ihtiyacın olursa yazman yeterli.",
    rol: "ikisi",
  },
];

// İki Umay'ın görev ayrımı: üye Umay'ı satıcı konularına, satıcı Umay'ı üye konularına karışmaz.
function rolYonlendirmesi(soruNorm: string, rol: "satici" | "musteri"): string | null {
  if (rol === "musteri" && /muhasebe|envanter|stok durumum|stoklarım|komisyonum|ödenen komisyon|kâr zarar|kar zarar|xml feed|mağaza raporu|satış raporum|rakip anali|fiyatımı \d+.*yap|ürün eklemek istiyorum|yeni ürün ekle/.test(soruNorm)) {
    return "Bu konu satıcı paneline ait; ben üye panelinde sipariş, kargo, iade, favori, puan ve adres konularında yardımcı olurum. Mağaza sahibiyseniz satıcı panelindeki Umay'a sorabilirsiniz.";
  }
  if (rol === "satici" && /puanım kaç|bakkal puanım|favorilerim nerede|adreslerim nerede|adresimi düzenle|kuponlarım nerede/.test(soruNorm)) {
    return "Bu konu üye paneline ait; ben satıcı panelinde ürün, sipariş, muhasebe ve mağaza konularında yardımcı olurum. Kişisel puan, favori ve adres konuları için üye panelindeki Umay'a sorabilirsiniz.";
  }
  return null;
}

export function bilgiCevabi(soruRaw: string, kisi: string, rol: "satici" | "musteri"): string {
  const soru = soruRaw.toLocaleLowerCase("tr-TR");
  const prefix = kisi ? `${kisi}, ` : "";
  const rolStr = rol === "satici" ? "satici" : "musteri";

  const yon = rolYonlendirmesi(soru, rol);
  if (yon) return prefix + yon;

  for (const kural of KURALLAR) {
    if (kural.rol && kural.rol !== "ikisi" && kural.rol !== rolStr) continue;
    if (kural.anahtarlar.some((a) => soru.includes(a.toLocaleLowerCase("tr-TR")))) {
      return prefix + kural.cevap;
    }
  }

  const konular =
    rol === "satici"
      ? "ürün ekleme, fiyat güncelleme, sipariş takibi, komisyon (%10), Pi ile ödeme, XML feed, mağaza düzeni, analitik ve panel girişi"
      : "sipariş takibi, iade, Pi ile ödeme, favoriler, puanlar, adresler ve satıcıya mesaj";
  return (
    prefix +
    `Bu konuda elimde net bilgi yok; yine de yardımcı olmaya çalışırım. En iyi cevap verebildiğim konular: ${konular}. ` +
    `Dilersen farklı şekilde sor, ya da destek hattımızdan ulaş: 0543 202 78 08.`
  );
}

export function bilgiStreamResponse(cevap: string) {
  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      writer.write({ type: "text-start", id: "0" });
      const chunks = cevap.match(/\s*\S+\s*/g) ?? [cevap];
      for (const chunk of chunks) {
        writer.write({ type: "text-delta", id: "0", delta: chunk });
      }
      writer.write({ type: "text-end", id: "0" });
    },
  });
  return createUIMessageStreamResponse({ stream });
}

// ── Katman 3: Araçlar (canlı sorgu cevapları) ─────────────────────
// Üye Umay'ı yalnızca üye araçlarını kullanır; satıcı araçları (muhasebe/stok/rakip…) üye panelinde çalışmaz.
function aracCevabi(soruNorm: string, rol: "satici" | "musteri"): string | null {
  if (rol === "musteri") {
    const u = uyeAracCevabi(soruNorm);
    if (u) return u;
    const noM = soruNorm.match(/(\d{4,})/);
    if (noM && /sipari|kargo|nerede|durum/.test(soruNorm)) {
      const s = siparisBul(noM[1]);
      if (s) {
        return (
          `${noM[1]} numaralı siparişin durumu: ${s.durum}. ` +
          `Ürün: ${s.urun}, adet: ${s.adet}, tutar: ${s.tutar}π.` +
          (s.takip ? ` Kargo takip numaran: ${s.takip}.` : "")
        );
      }
      return `${noM[1]} numaralı sipariş bulunamadı. Numarayı kontrol edip tekrar sorabilirsin.`;
    }
    return null;
  }
  // Yoruma cevap taslağı
  if (/yoruma cevap|yorumuna cevap|cevaplansın|cevaplansin|cevap yaz/.test(soruNorm)) {
    const y =
      yorumBul(soruNorm) ??
      yorumListesi().find((x) => !x.cevaplandi) ??
      yorumListesi()[0];
    if (y) {
      const taslak =
        y.puan <= 3
          ? `Merhaba ${y.kullanici}, yaşadığınız deneyim için özür dileriz. ${y.urun} ürününüzle ilgili sorunu hemen çözmek için mesaj kutusundan bize yazar mısınız? Telafide yardımcı olacağız.`
          : `Merhaba ${y.kullanici}, güzel yorumunuz için çok teşekkür ederiz! ${y.urun} ürünümüzü beğenmenize sevindik. Tekrar bekleriz.`;
      return (
        `${y.urun} için ${y.kullanici} kullanıcısının yorumuna hazır cevabın:\n` +
        `"${taslak}"` +
        `\nİstersen paneldeki yorum bölümünden bu cevabı doğrudan gönderebilirsin.`
      );
    }
  }

  // Rakip mağaza analizi
  if (/analiz|rakip/.test(soruNorm)) {
    const mag = magazaBul(soruNorm);
    if (mag) {
      const satirlar = mag.urunler.map((u) => `• ${u.urun}: ${u.fiyat}π${u.seninMi ? " (senin mağazan)" : ""}`).join("\n");
      return (
        `${mag.magaza} (@${mag.pi}) analizi:\n${satirlar}\nOrtalama puanı: ${mag.ortalamaPuan}. ` +
        (mag.enUcuzOldugu.length
          ? `En ucuz olduğu ürünler: ${mag.enUcuzOldugu.join(", ")}.`
          : "En ucuz olduğu ürün yok; fiyatlarında rekabet alanı var.")
      );
    }
  }

  // Aynı ürünü kimler satıyor / fiyatları
  const rakipUrunu = urunleriBul(soruNorm)[0];
  if (rakipUrunu && /kimler|kimde|satıyor|satan|fiyatı ne|fiyatları|rakip/.test(soruNorm)) {
    const a = analizEt(rakipUrunu);
    const liste = rakipUrunu.satıcılar
      .map((s) => `• ${s.magaza} (@${s.pi}): ${s.fiyat}π, puan ${s.puan}, stok ${s.stok}${s.seninMi ? " (senin mağazan)" : ""}`)
      .join("\n");
    return `${rakipUrunu.urun} için satıcılar:\n${liste}\n${a.oneri}`;
  }

  // Onaylı işlem kuralı: yazma isteğinde önce öneriyi söyle, onay bekle
  if (
    /(fiyatı|fiyatımı).*(\d+\s*(?:π|pi))|(?:\d+\s*(?:π|pi)).*yap|yorumu gönder|siparişi kargoya ver|stoku güncelle/.test(soruNorm) &&
    !/nasıl|nasil|nereden|yapılır|yapilir/.test(soruNorm)
  ) {
    return "Bu işlemi yapmadan önce sana söylemek istedim: hiçbir değişikliği kendi başıma yapmıyorum. Önce adım adım ne yapılacağını sana anlatırım, sen onaylarsın, sonra birlikte yaparız. Onaylıyor musun?";
  }

  // Fiyat hesaplama: net hedef → satış fiyatı (komisyon %10)
  const fiyatM = soruNorm.match(/(\d+)\s*(?:π|pi)/);
  if (fiyatM && /net|kazan|kalsın|kalsin/.test(soruNorm)) {
    const hedef = parseInt(fiyatM[1], 10);
    const f = fiyatHesapla(hedef);
    return `${f.net}π net kazanmak için ürün fiyatını ${f.fiyat}π yapmalısın. Hesap: %10 komisyon ${f.komisyon}π düşer, sana ${f.net}π kalır. Kargo/paketleme giderini de eklemeyi unutma.`;
  }

  // Dönemsel hesap dökümü (günlük / haftalık / 15 günlük)
  if (/15 günlük|haftalık|günlük hesap|hesap dökümü|hesap dokumu|dönemsel|donemsel|son 15|son 7 gün/.test(soruNorm)) {
    const gun = /15/.test(soruNorm) ? 15 : /hafta|7 gün/.test(soruNorm) ? 7 : 1;
    const d = donemselOzet(gun);
    const satirlar = d.gunler.map((g) => `• ${g.etiket}: ${g.satis} satış, ${g.gelir}π`).join("\n");
    return (
      `Son ${gun === 1 ? "1 günün" : `${gun} günün`} hesap dökümün:\n${satirlar}\n` +
      `Toplam: ${d.toplamSatis} satış, ${d.toplamGelir}π gelir. Komisyon (%10) ${d.komisyon}π, giderler ${d.giderler}π, net kazanç ${d.net}π.`
    );
  }

  // Kargoya verilecek (hazırlanan) siparişler
  if (/kargoya verilecek|hazırlanan siparişler|hazirlanan siparisler|bekleyen siparişler/.test(soruNorm)) {
    const list = hazirlananSiparisler();
    if (!list.length) return "Kargoya verilmeyi bekleyen siparişin yok.";
    return (
      "Kargoya verilmeyi bekleyen siparişlerin:\n" +
      list.map((s) => `• #${s.id} ${s.urun} (${s.musteri}) — ${s.adet} adet, ${s.tutar}π${s.not ? ` Not: ${s.not}` : ""}`).join("\n")
    );
  }

  // Kâr/zarar durumu
  if (/kar zarar|kâr zarar|kar\+zarar|zarar ediyor|zararda mıyım|hangi ürün karlı|en karlı/.test(soruNorm)) {
    const k = karZararOzeti();
    const liste = k.urunler.map((u) => `• ${u.ad}: ${u.satis} satış, net ${u.net}π (marj %${u.marj})`).join("\n");
    return (
      `Kâr/zarar özetin:\n${liste}\n` +
      `Toplam gelir ${k.toplamGelir}π − ürün maliyeti ${k.toplamMaliyet}π − komisyon (${k.toplamKomisyon}π) − giderler (${k.giderler}π) = Net kâr ${k.netKar}π. ` +
      `En kârlı ürünün: ${k.enKarli.ad} (${k.enKarli.net}π net).`
    );
  }

  // Komisyon takibi
  if (/komisyon takibi|komisyonum|ödenen komisyon|komisyon dökümü/.test(soruNorm)) {
    const t = komisyonTakibi();
    const liste = t.urunler.map((u) => `• ${u.ad}: ${u.komisyon}π`).join("\n");
    return (
      `Komisyon takibin:\n${liste}\n` +
      `Toplam komisyon (tüm zamanlar): ${t.toplam}π. Son 15 günün komisyonu: ${t.son15Komisyon}π (${t.son15Gelir}π gelir üzerinden %10).`
    );
  }

  // Muhasebe özeti
  if (/muhasebe|gelir gider|komisyon hesabı|komisyon hesabi|net kazanç|net kazanc/.test(soruNorm)) {
    const m = muhasebeOzeti();
    return (
      `Muhasebe özetin:\n• Toplam gelir: ${m.toplamGelir}π\n• Komisyon (%10): ${m.komisyon}π\n• Giderler (kargo/paketleme): ${m.giderler}π\n• Net kazanç: ${m.net}π\nToplam satış: ${m.toplamSatis}, ortalama puan: ${m.ortalamaPuan}.`
    );
  }

  // Kargodaki siparişler listesi
  if (/kargodaki siparişler|kargoya verilenler|kargoda olan/.test(soruNorm)) {
    const list = kargodakiSiparisler();
    if (!list.length) return "Şu an kargoda siparişin görünmüyor.";
    return (
      "Kargoda olan siparişlerin:\n" +
      list.map((s) => `• #${s.id} ${s.urun} (${s.musteri}) — takip: ${s.takip ?? "-"}`).join("\n")
    );
  }

  // Yorumlar listesi
  if (/yorumlarım|yorumlarıma|yorumlara bak|yeni yorum|yorumlar nerede/.test(soruNorm)) {
    const list = yorumListesi();
    const satirlar = list
      .map((y) => `• ${y.urun} — ${y.kullanici} (${y.puan}/5): "${y.yorum}" ${y.cevaplandi ? "[cevaplandı]" : "[cevap bekliyor]"}`)
      .join("\n");
    return `Ürün yorumların:\n${satirlar}\nCevap bekleyenleri söylersen hazır cevap taslağı yazarım.`;
  }

  // Genel mağaza raporu (tüm başlıklar tek metinde)
  if (/genel rapor|mağaza raporu|magaza raporu|tüm rapor|her şeyi özetle|her seyi ozetle|mağazamın durumu|magazamın durumu/.test(soruNorm)) {
    const g = genelRapor();
    return (
      `Mağaza genel raporun:\n` +
      `• Satış: ${g.satis.toplamSatis} adet, gelir ${g.satis.toplamGelir}π, ortalama puan ${g.satis.ortalamaPuan}\n` +
      `• Komisyon: ${g.muhasebe.komisyon}π, net kazanç (giderler sonrası): ${g.muhasebe.net}π, net kâr (maliyet sonrası): ${g.karZarar.netKar}π\n` +
      `• Kritik stok: ${g.kritikStok.length ? g.kritikStok.map((u) => `${u.ad} (${u.stok} adet)`).join(", ") : "yok"}\n` +
      `• Kargoya verilecek sipariş: ${g.bekleyenSiparis.length} (${g.bekleyenSiparis.map((s) => `#${s.id}`).join(", ") || "-"})\n` +
      `• Cevap bekleyen yorum: ${g.cevapsizYorum.length}\n` +
      `• En kârlı ürünün: ${g.karZarar.enKarli.ad} (${g.karZarar.enKarli.net}π net).`
    );
  }

  // Büyüme trendi (son 7 gün vs önceki 7 gün)
  if (/büyüme|buyume|büyüme trendi|trend|geçen haftaya göre|gecen haftaya gore/.test(soruNorm)) {
    const d = donemKarsilastir();
    const yon = d.farkYuzde >= 0 ? "artış" : "düşüş";
    return (
      `Son 14 günün karşılaştırması:\n• Önceki 7 gün: ${d.oncekiSatis} satış, ${d.oncekiGelir}π gelir\n• Son 7 gün: ${d.sonrakiSatis} satış, ${d.sonrakiGelir}π gelir\nFark: %${Math.abs(d.farkYuzde)} ${yon}. ` +
      (d.farkYuzde >= 0
        ? "İvmeyi korumak için en çok satan ürününde stok ve görseli canlı tut, yorumlara hızlı cevap ver."
        : "Düşüşü durdurmak için önce en çok satan ürününün stok ve fiyatını gözden geçir, kupon/kampanya dene; istersen satış artırma adımlarını anlatayım.")
    );
  }

  // Satış raporu
  if (/satış raporu|satis raporu|aylık rapor|aylik rapor|en çok satan/.test(soruNorm)) {
    const r = raporOzeti();
    const liste = r.urunBazli.map((u) => `• ${u.ad}: ${u.satis} satış (${u.puan} puan)`).join("\n");
    return `Satış raporu özetin:\n${liste}\nToplam: ${r.toplamSatis} satış, ${r.toplamGelir}π gelir. En çok satan ürünün: ${r.enCokSatan.ad}.`;
  }

  const noM = soruNorm.match(/(\d{4,})/);
  if (noM && /sipari|kargo|nerede|durum/.test(soruNorm)) {
    const s = siparisBul(noM[1]);
    if (s) {
      return (
        `${noM[1]} numaralı siparişin durumu: ${s.durum}. ` +
        `Ürün: ${s.urun}, adet: ${s.adet}, tutar: ${s.tutar}π, müşteri: ${s.musteri}.` +
        (s.takip ? ` Kargo takip numaran: ${s.takip}.` : "") +
        (s.not ? ` Müşteri notu: ${s.not}` : "")
      );
    }
    return `${noM[1]} numaralı sipariş bulunamadı. Numarayı kontrol edip tekrar sorabilirsin.`;
  }

  if (/stok durumum|stoklarım|stoklarim|stoklar ne|hangi ürün.*stok|stok.*azalan|envanter/.test(soruNorm)) {
    const { urunler, kritik } = stokDurumu();
    const satirlar = urunler.map((u) => `• ${u.ad}: ${u.stok} adet (${u.durum})`).join("\n");
    const kritikMetni = kritik.length
      ? `\nKritik stok (<5): ${kritik.map((u) => `${u.ad} (${u.stok})`).join(", ")}.`
      : "\nKritik stok uyarısı yok.";
    return `Güncel stok durumun:\n${satirlar}${kritikMetni}`;
  }

  if (/satış özetim|satis ozetim|toplam kazanç|toplam kazanc|ne kadar kazand|satışlarım nasıl|satislarim nasil/.test(soruNorm)) {
    const o = satisOzeti();
    return `Satış özetin: toplam ${o.toplamSatis} satış, toplam ${o.toplamGelir}π gelir, ortalama puan ${o.ortalamaPuan}, bu ay ${o.goruntulenme} görüntülenme. Komisyon (%10) sonrası net tutar paneldeki Analitik sekmesinde görünür.`;
  }

  return null;
}

// ── Katman 2: Bilgi kaynakları (RAG) ───────────────────────────────
type Parca = { baslik: string; metin: string; embed?: number[]; rol?: "satici" | "musteri" | "ikisi" };

function dosyaRol(f: string): "satici" | "musteri" | "ikisi" {
  const a = f.toLocaleLowerCase("tr-TR");
  if (a.includes("musteri") || a.includes("uye")) return "musteri";
  if (a.includes("satici") || a.includes("odeme") || a.includes("rapor") || a.includes("magaza") || a.includes("gunluk") || a.includes("urun")) return "satici";
  return "ikisi";
}

const YEDEK_PARCALAR: Parca[] = [
  {
    baslik: "Satıcı Paneli",
    rol: "satici",
    metin: "Satıcı paneli ürün, sipariş, analitik, mağaza düzenleme ve profil sekmelerinden oluşur. Ürün eklemek için Ürünlerim sekmesinden Yeni Ürün Ekle kullanılır, fiyatlar π cinsindendir, platform komisyonu %10'dur.",
  },
];

let parcalarCache: Parca[] | null = null;
function parcalariYukle(): Parca[] {
  if (parcalarCache) return parcalarCache;
  try {
    const dir = join(process.cwd(), "docs", "ai-bilgi");
    const files = readdirSync(dir).filter((f) => f.endsWith(".md") && !f.includes("degerlendirme"));
    const out: Parca[] = [];
    for (const f of files) {
      const md = readFileSync(join(dir, f), "utf8");
      let baslik = f;
      for (const p of md.split(/\n\s*\n/)) {
        const t = p.trim();
        if (!t) continue;
        if (t.startsWith("# ")) {
          baslik = t.replace(/^#+\s*/, "");
          continue;
        }
        out.push({ baslik, metin: t.replace(/^#+\s*/gm, ""), rol: dosyaRol(f) });
      }
    }
    parcalarCache = out.length ? out : YEDEK_PARCALAR;
  } catch {
    parcalarCache = YEDEK_PARCALAR;
  }
  return parcalarCache;
}

async function embed(metin: string): Promise<number[] | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch("http://127.0.0.1:11434/api/embed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "nomic-embed-text", input: metin }),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!r.ok) return null;
    const d: any = await r.json();
    return Array.isArray(d.embeddings) ? d.embeddings[0] : d.embedding ?? null;
  } catch {
    return null;
  }
}

function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const d = Math.sqrt(na) * Math.sqrt(nb);
  return d > 0 ? dot / d : 0;
}

async function enIyiParcalar(soru: string, rol: "satici" | "musteri" = "satici", max = 3): Promise<Parca[]> {
  const parcalar = parcalariYukle().filter((p) => !p.rol || p.rol === "ikisi" || p.rol === rol).slice(0, 60);
  const qEmb = await embed(soru);
  if (qEmb) {
    const scored: { p: Parca; skor: number }[] = [];
    const todo = parcalar.filter((p) => !p.embed);
    for (let i = 0; i < todo.length; i += 6) {
      const batch = todo.slice(i, i + 6);
      await Promise.all(batch.map(async (p) => { p.embed = (await embed(p.metin)) ?? undefined; }));
    }
    for (const p of parcalar) if (p.embed) scored.push({ p, skor: cosine(qEmb, p.embed) });
    scored.sort((x, y) => y.skor - x.skor);
    // Embed benzerliği tek başına yeterli değil: en az bir anlamlı ortak kelime de şart
    const qWords = soru
      .toLocaleLowerCase("tr-TR")
      .split(/[^a-zçğıöşü0-9]+/i)
      .filter((w) => w.length >= 4);
    const top = scored
      .filter((s) => {
        if (s.skor <= 0.5) return false;
        const metin = s.p.metin.toLocaleLowerCase("tr-TR");
        return qWords.some((w) => metin.includes(w));
      })
      .slice(0, max);
    if (top.length) return top.map((s) => s.p);
  }
  const words = soru
    .toLocaleLowerCase("tr-TR")
    .split(/[^a-zçğıöşü0-9]+/i)
    .filter((w) => w.length > 2);
  const scored2 = parcalar
    .map((p) => {
      const metin = p.metin.toLocaleLowerCase("tr-TR");
      const skor = words.reduce((a, w) => a + (metin.includes(w) ? 1 : 0), 0);
      return { p, skor };
    })
    .filter((s) => s.skor >= 2)
    .sort((x, y) => y.skor - x.skor)
    .slice(0, max);
  return scored2.map((s) => s.p);
}

async function fetchZamanAsimli(ms: number, fn: (signal: AbortSignal) => Promise<Response>): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fn(ctrl.signal);
  } finally {
    clearTimeout(t);
  }
}

async function callOllama(system: string, user: string): Promise<string | null> {
  const r = await fetchZamanAsimli(20000, (signal) =>
    fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.AI_OLLAMA_MODEL || "qwen2.5:3b",
        stream: false,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        options: { num_predict: 450, temperature: 0.2 },
      }),
      signal,
    })
  );
  if (!r.ok) return null;
  const d: any = await r.json();
  const txt = (d?.message?.content || "").toString().trim();
  return txt.length > 10 ? txt : null;
}

async function modelCevabi(
  soru: string,
  parcalar: Parca[],
  kisi: string,
  rol: "satici" | "musteri"
): Promise<string | null> {
  const baglam = parcalar.map((p) => `[${p.baslik}] ${p.metin}`).join("\n\n");
  const system =
    `Sen Ucuzcubakkal'ın ${rol === "satici" ? "satıcı" : "müşteri"} destek asistanısın. ` +
    `Sadece aşağıdaki bilgi parçalarına dayanarak Türkçe cevap ver; bilgi yoksa bilmiyorum de ve destek hattı 0543 202 78 08 öner. ` +
    `Kullanıcıya "${kisi}" diye hitap et. Kısa, net ve adım adım yaz. Uydurma bilgi verme.\n\nBİLGİ:\n${baglam}`;

  // Kendi asistanımız: yerel Ollama yalnızca AI_PROVIDERS içinde "ollama" yazıyorsa denenir.
  // Bulut model kullanılmaz; çalışmazsa bilgi motoru (kurallar + belgeler) cevap verir.
  const providers = (process.env.AI_PROVIDERS || "")
    .split(",")
    .map((x) => x.trim().toLowerCase());
  if (!providers.includes("ollama")) return null;
  try {
    return await callOllama(system, soru);
  } catch {
    return null;
  }
}

function cevapsizKaydet(soru: string, rol: string) {
  try {
    const dir = join(process.cwd(), "data");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    appendFileSync(
      join(dir, "ai-cevap-verilemeyenler.log"),
      `${new Date().toISOString()} [${rol}] ${soru.replace(/\s+/g, " ").slice(0, 240)}\n`,
      "utf8"
    );
  } catch {
    /* kayıt tutulamasa da cevap ver */
  }
}

// ── Birleşik cevaplayıcı: araçlar → kurallar → RAG/model → kayıtlı yedek ──
export async function bilgiCevabiAsync(
  soruRaw: string,
  kisi: string,
  rol: "satici" | "musteri",
  gecmis: string[] = []
): Promise<{ cevap: string; bulundu: boolean }> {
  const soruNorm = soruRaw.toLocaleLowerCase("tr-TR");
  const prefix = kisi ? `${kisi}, ` : "";

  const yon = rolYonlendirmesi(soruNorm, rol);
  if (yon) return { cevap: prefix + yon, bulundu: true };

  // Sohbet özeti: bu konuşmadaki konuları geçmiş mesajlardan çıkarır
  if (
    rol === "musteri" &&
    /sohbet özeti|konuştuklarımız|bugün neler konuştuk/.test(soruNorm)
  ) {
    const konuHaritasi: Array<[RegExp, string]> = [
      [/kargo|sipariş/, "kargo/sipariş takibi"],
      [/puan/, "Bakkal puanları"],
      [/kupon/, "kupon önerileri"],
      [/iade|iptal/, "iade/iptal"],
      [/favori/, "favoriler"],
      [/adres/, "adresler"],
      [/fiyat|indirim/, "fiyat/indirim"],
      [/yorum/, "yorumlar"],
      [/hatırlat/, "hatırlatıcılar"],
      [/hediye/, "hediye önerisi"],
    ];
    const metin = (gecmis ?? []).join(" ").toLocaleLowerCase("tr-TR");
    const konular = konuHaritasi.filter(([r]) => r.test(metin)).map(([, ad]) => ad);
    return {
      cevap:
        prefix +
        `Bugün konuştuklarımız: ${konular.length ? konular.join(", ") : "genel sohbet"}. Kaldığın yerden devam etmek istersen ilgili konuyu söylemen yeterli.`,
      bulundu: true,
    };
  }

  // Üye İngilizce soruyorsa İngilizce cevap ver (hitap öneki eklenmez)
  if (rol === "musteri") {
    const en = uyeAracCevabiEn(soruNorm);
    if (en) return { cevap: en, bulundu: true };
  }

  // Üyenin tonuna göre üslup: acilse kısa özet girişi, detay isterse ayrıntılı giriş
  const ton =
    rol === "musteri" && /acil|hemen ol|hızlı ol|çabuk/.test(soruNorm)
      ? "Hızlıca özetleyeyim: "
      : rol === "musteri" && /detaylı anlat|ayrıntılı anlat/.test(soruNorm)
        ? "Detaylı anlatayım: "
        : "";

  const arac = aracCevabi(soruNorm, rol);
  if (arac) return { cevap: prefix + ton + arac, bulundu: true };

  const kural = KURALLAR.find((k) => {
    if (k.rol && k.rol !== "ikisi" && k.rol !== rol) return false;
    return k.anahtarlar.some((a) => soruNorm.includes(a.toLocaleLowerCase("tr-TR")));
  });
  if (kural) return { cevap: prefix + ton + kural.cevap, bulundu: true };

  const parcalar = await enIyiParcalar(soruRaw, rol);
  if (parcalar.length) {
    const model = await modelCevabi(soruRaw, parcalar, kisi, rol);
    if (model) return { cevap: model, bulundu: true };
    return {
      cevap: prefix + "İlgili bilgi şöyle:\n" + parcalar.map((p) => p.metin).join("\n\n"),
      bulundu: true,
    };
  }

  cevapsizKaydet(soruRaw, rol);
  return { cevap: bilgiCevabi(soruRaw, kisi, rol), bulundu: false };
}
