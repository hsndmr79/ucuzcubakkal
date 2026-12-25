"use client";

import Link from "next/link";
import { Header } from "@/components/header";
import { Badge } from "@/components/ui/badge";
import { Scale, ChevronRight, Mail } from "lucide-react";

const SECTIONS = [
  {
    id: "veri-sorumlusu",
    title: "1. Veri Sorumlusu",
    content: `6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, ucuzcubakkal.com üzerinden işlenen kişisel verileriniz bakımından veri sorumlusu Koza Ajans'tır.

**Veri sorumlusu:** Koza Ajans
**E-posta:** bilgi@kozaajans.com
**Web sitesi:** kozaajans.com`,
  },
  {
    id: "islenen-veriler",
    title: "2. İşlenen Kişisel Veriler",
    content: `**Sunucumuzda ve veritabanımızda tutulanlar**

**Hesap:** Pi kullanıcı adınız, Pi kullanıcı kimliğiniz (uid), görünen adınız, hesap türünüz (alıcı veya satıcı), kayıt tarihiniz ve oturum kaydınız. Pi şifrenizi veya cüzdan anahtarlarınızı görmeyiz ve istemeyiz.

**Satıcı hesabı:** Yönetici tarafından açılan satıcı hesaplarında ad, e-posta adresi, Pi kullanıcı adı, ürünler ve satıcıya yapılacak ödemelerin kaydı.

**Sipariş kayıtları:** Ad soyad, telefon, teslimat adresi, ürünler, tutar, ödeme numarası, sipariş durumu, kargo takip numarası ve sipariş notu. Ödeme adımına geçtiğinizde bu bilgiler, ödeme tamamlanmasa da kaydedilir.

**İade ve ürün şikâyeti:** Adınız veya Pi kullanıcı adınız, ürün, tutar, seçtiğiniz neden ve yazdığınız açıklama.

**İletişim ve görüş mesajları:** Adınız, konu ve mesajınız ile formda yazdığınız e-posta, telefon, sipariş numarası, şirket adı, teslim tarihi ve bütçe bilgileri. İletişim, toplu sipariş, anlaşmazlık ve satıcıya soru formları bu kapsamdadır.

**Satıcı başvurusu:** Pi kullanıcı adınız, e-posta, telefon, şehir, ülke, mağaza adı, satıcı tipi, kategori, tanıtım yazısı ve kargo bölgeleri.

**Arama ve asistan:** Arama kutusuna yazdığınız kelimeler ile asistanın cevaplayamadığı sorular, adınız eklenmeden kaydedilir. Bu alanlara kişisel bilgi yazmamanızı öneririz.

**IP adresi:** Art arda çok sayıda istek gönderilmesini önlemek için kısa süreli olarak sunucu belleğinde kullanılır, veritabanımıza yazılmaz.

**Yalnızca kendi cihazınızda tutulanlar**

**Alışveriş tercihleri:** Sepet, favoriler, takip ettiğiniz mağazalar, son baktığınız ürünler, arama geçmişi, fiyat teklifleri, dil ve tema seçimi.

**Profil bilgileri:** Profil adı, profil fotoğrafı, adres defteri ve yorumlarınız.

**Satıcı başvurusu taslağı:** Başvuru formuna yazdıklarınız, siz gönderene kadar cihazınızda durur ve gönderince silinir.

Bu bilgiler tarayıcınızın yerel deposunda durur ve oradan sunucumuza gönderilmez. Tarayıcınızın site verilerini temizlediğinizde silinir. Ortak kullanılan bir cihazda işiniz bitince site verilerini temizleyin.`,
  },
  {
    id: "toplama-yontemi",
    title: "3. Verilerin Toplanma Yöntemi",
    content: `Kişisel verileriniz; Pi hesabınızla giriş yaptığınızda Pi Network üzerinden, sitedeki formları doldurduğunuzda, arama yaptığınızda, asistana yazdığınızda ve ödeme yaptığınızda elektronik ortamda, tamamen veya kısmen otomatik yollarla toplanır.

WhatsApp, telefon veya e-posta ile bize ulaşırsanız paylaştığınız bilgiler de talebinizi yanıtlamak için işlenir.`,
  },
  {
    id: "isleme-amaci",
    title: "4. İşleme Amaçları ve Hukuki Sebepler",
    content: `| Amaç | İşlenen veri | Hukuki sebep |
| Pi hesabıyla giriş ve üyelik | Hesap ve oturum bilgileri | Sözleşmenin kurulması ve ifası (KVKK m.5/2-c) |
| Sipariş, ödeme ve satıcı ödemesi | Sipariş, ödeme ve satıcı kayıtları | Sözleşmenin kurulması ve ifası (m.5/2-c) |
| Satıcı başvurusunun değerlendirilmesi | Satıcı başvurusu | Sözleşmenin kurulması (m.5/2-c) |
| İade ve şikâyetlerin sonuçlandırılması | İade ve şikâyet kayıtları | Sözleşmenin ifası (m.5/2-c), bir hakkın tesisi, kullanılması veya korunması (m.5/2-e) |
| Yasal kayıt ve bilgi verme yükümlülükleri | Sipariş ve ödeme kayıtları | Hukuki yükümlülük (m.5/2-ç) |
| Kötüye kullanımın önlenmesi | IP adresi, oturum bilgisi | Meşru menfaat (m.5/2-f) |
| Arama ve asistanın geliştirilmesi | Arama kelimeleri, cevaplanamayan sorular | Meşru menfaat (m.5/2-f) |
| Görüş ve soruların yanıtlanması | İletişim ve görüş mesajları, yazışmalar | Meşru menfaat (m.5/2-f) |

Sitede reklam veya ziyaretçi izleme çerezi kullanılmaz.`,
  },
  {
    id: "aktarim",
    title: "5. Kişisel Verilerin Aktarımı",
    content: `Kişisel verileriniz satılmaz. Yukarıdaki amaçlarla sınırlı olarak şu taraflara aktarılabilir:

**Pi Network:** Giriş ve ödemenin doğrulanması için. Ödemede tutar, sipariş numarası ve ürün adları Pi ödeme kaydına yazılır. Pi ödemeleri blok zincirine işlenir ve oradan silinemez.

**Neon:** Veritabanı hizmeti için. Hesap, sipariş, başvuru, mesaj, iade, şikâyet ve arama kayıtları burada tutulur.

**Vercel:** Sitenin barındırılması için. Siteye yaptığınız istekler ve IP adresiniz bu hizmetten geçer.

**Satıcılar:** Siparişinizi hazırlayıp gönderebilmeleri için sipariş bilgileriniz, ad soyad, telefon ve teslimat adresiniz.

**Yetkili kurumlar:** Kanunen zorunlu olduğunda, istenen bilgiyle sınırlı olarak.

**Tarayıcınızın doğrudan bağlandığı hizmetler:** Pi Network yazılımı ve Unsplash'ta duran bazı görseller yüklenirken IP adresiniz bu hizmetlere iletilir. Asistanda sesle soru sorarsanız sesinizi yazıya tarayıcınızın kendi ses tanıma hizmeti çevirir; bize yalnızca yazı ulaşır.

Pi Network, Neon, Vercel ve Unsplash yurt dışında bulunan hizmetlerdir; bu hizmetler kullanılırken verileriniz yurt dışına aktarılabilir.`,
  },
  {
    id: "saklama",
    title: "6. Saklama Süreleri",
    content: `| Veri | Saklama süresi |
| Oturum | 8 saat sonra geçersiz olur |
| Hesap bilgileri | Hesabınız açık olduğu sürece; silme talebinizde silinir |
| Sipariş ve ödeme kayıtları | İlgili mevzuattaki zorunlu saklama süresi boyunca |
| Ödemesi tamamlanmayan siparişler | Amaç için gerekli olduğu sürece; silme talebinizde silinir |
| Satıcı başvurusu | Başvuru sonuçlanana kadar; onaylanırsa satıcı hesabı açık olduğu sürece |
| İade ve şikâyet kayıtları | Talep sonuçlanana ve olası uyuşmazlıklar için yasal süreler dolana kadar |
| İletişim ve görüş mesajları, arama kelimeleri, asistan soruları | Amaç için gerekli olduğu sürece |
| Cihazınızdaki veriler | Siz silene kadar |

Saklama sebebi ortadan kalkan veriler silinir, yok edilir veya anonim hâle getirilir. Silme talebinizi bilgi@kozaajans.com adresine iletebilirsiniz.`,
  },
  {
    id: "haklariniz",
    title: "7. Haklarınız (KVKK m.11)",
    content: `Bize başvurarak şunları isteyebilirsiniz:

• Kişisel verilerinizin işlenip işlenmediğini öğrenme
• İşlenmişse buna ilişkin bilgi talep etme
• İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme
• Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme
• Eksik veya yanlış işlenmişse düzeltilmesini isteme
• KVKK m.7'deki şartlarla silinmesini veya yok edilmesini isteme
• Düzeltme, silme ve yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme
• Yalnızca otomatik sistemlerle yapılan analiz sonucunda aleyhinize bir sonuç çıkmasına itiraz etme
• Kanuna aykırı işleme nedeniyle zarara uğrarsanız zararın giderilmesini talep etme`,
  },
  {
    id: "basvuru",
    title: "8. Başvuru Yolu",
    content: `Başvurunuzu **bilgi@kozaajans.com** adresine, konu satırına "KVKK Başvurusu" yazarak gönderebilirsiniz. Kimliğinizi doğrulayabilmemiz için kayıtlı Pi kullanıcı adınızı da yazın.

Başvurunuzda ad ve soyadınız, size ulaşabileceğimiz bir adres ve talebinizin konusu bulunmalıdır. Başvuru usulüne ilişkin mevzuatın aradığı diğer bilgileri gerekirse sizden isteriz.

Başvurular en geç **30 gün** içinde ücretsiz sonuçlandırılır. İşlem ayrıca bir maliyet gerektirirse Kişisel Verileri Koruma Kurulu'nun belirlediği tarifedeki ücret istenebilir.

Başvurunuz reddedilirse, cevabı yetersiz bulursanız veya süresinde cevap alamazsanız Kişisel Verileri Koruma Kurulu'na şikâyette bulunabilirsiniz: kvkk.gov.tr`,
  },
];

export default function KvkkPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header showBack title="KVKK Aydınlatma Metni" />

      {/* Hero */}
      <div className="bg-secondary border-b border-border py-10 px-4">
        <div className="container mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
            <Scale className="h-6 w-6 text-primary" />
          </div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold mb-2">KVKK Aydınlatma Metni</h1>
          <p className="text-sm text-muted-foreground">Son güncelleme: 25 Aralık 2026</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Badge variant="secondary" className="text-xs">6698 Sayılı KVKK</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-3 max-w-xl mx-auto text-pretty">
            Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında kişisel verilerinizin
            işlenmesine ilişkin aydınlatma yükümlülüğümüzün yerine getirilmesi amacıyla hazırlanmıştır.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex flex-col md:flex-row gap-8">

          {/* Sidebar */}
          <aside className="md:w-56 flex-shrink-0">
            <div className="sticky top-20 bg-card border border-border rounded-xl p-4 space-y-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">İçindekiler</p>
                <nav className="space-y-1">
                  {SECTIONS.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary py-1 transition-colors"
                    >
                      <ChevronRight className="h-3 w-3 flex-shrink-0" />
                      <span>{s.title.replace(/^\d+\.\s/, "")}</span>
                    </a>
                  ))}
                </nav>
              </div>
              {/* Hizli iletisim */}
              <div className="border-t border-border pt-4 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">KVKK Başvuru</p>
                <a href="mailto:bilgi@kozaajans.com" className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors">
                  <Mail className="h-3 w-3" />
                  bilgi@kozaajans.com
                </a>
              </div>
            </div>
          </aside>

          {/* Icerik */}
          <main className="flex-1 min-w-0">
            <div className="space-y-10">
              {SECTIONS.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-20">
                  <h2 className="text-lg font-bold mb-4 pb-2 border-b border-border">{section.title}</h2>
                  <div className="text-sm text-muted-foreground leading-relaxed space-y-3">
                    {section.content.split("\n\n").map((para, i) => {
                      if (para.includes("| ")) {
                        const rows = para.split("\n").filter(r => r.trim().startsWith("|"));
                        return (
                          <div key={i} className="overflow-x-auto">
                            <table className="w-full text-xs border border-border rounded-lg overflow-hidden">
                              <tbody>
                                {rows.map((row, ri) => {
                                  const cells = row.split("|").filter(Boolean).map(c => c.trim());
                                  return (
                                    <tr key={ri} className={ri === 0 ? "bg-muted font-semibold" : "border-t border-border"}>
                                      {cells.map((cell, ci) => (
                                        <td key={ci} className="px-3 py-2 text-foreground">{cell}</td>
                                      ))}
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        );
                      }
                      return (
                        <p key={i} className="whitespace-pre-line">
                          {para.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
                            part.startsWith("**") && part.endsWith("**")
                              ? <strong key={j} className="text-foreground font-semibold">{part.replace(/\*\*/g, "")}</strong>
                              : part
                          )}
                        </p>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-12 pt-6 border-t border-border flex flex-wrap gap-4 text-sm text-muted-foreground">
              <Link href="/gizlilik" className="hover:text-primary transition-colors">Gizlilik Politikası</Link>
              <Link href="/kullanim-kosullari" className="hover:text-primary transition-colors">Kullanım Koşulları</Link>
              <Link href="/hakkimizda" className="hover:text-primary transition-colors">Hakkımızda</Link>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
