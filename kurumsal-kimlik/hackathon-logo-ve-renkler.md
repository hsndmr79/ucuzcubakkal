# Ucuzcubakkal — Hackathon Logo, Yazı Stili ve Renkler

Bu dosya, Pi Hackathon başvurusu ve ileride yapılacak tüm tasarım işleri için
logo, font ve renklerin kayıtlı hâlidir. Değiştirmeden önce bu dosyaya bakınız.

## Logo Dosyaları

| Dosya | Boyut | Kullanım |
|---|---|---|
| `public/logo-hackathon.png` | 1200×1200 | Hackathon görseli (beyaz zemin): üstte "Ucuzcu", altında "bakkal" |
| `public/logo-hackathon-saydam.png` | 1200×1200 | Aynı logo, saydam zemin: her zemine uyar |
| `public/pi-logo.png` | 270×270 | Resmî Pi amblemi (minepi.com'dan alındı, altın π) |
| `public/pi-logo-beyaz.png` | 270×270 | Pi ambleminin beyaz renklendirilmiş hâli (yedek) |
| `public/logo-simge-altin.png` | — | Eski simgenin altın/mor renklendirilmiş hâli (yedek) |
| `kurumsal-kimlik/logo.jpg` | — | Orijinal fotoğraf logo (yıldız + tente) |
| `kurumsal-kimlik/logo-pill.html` | kaynak | Eski tek satırlık yatay logonun üretim şablonu |
| `kurumsal-kimlik/logo-stack.html` | kaynak | İki satırlık (Ucuzcu / bakkal) logonun üretim şablonu |

Sitede üst menüdeki yazı, logo görseli olmadan aynı tasarımın canlı hâlidir
(`components/ucb-logo.tsx`).

## Yazı Stili (Font)

- **Font:** Atma — **Bold 700**
- Kaynak: Google Fonts (https://fonts.google.com/specimen/Atma) — açık lisanslı (OFL)
- Sitede: `next/font/google` ile `Atma` (weight 600/700), CSS değişkeni `--font-atma`
- Uygulama yeri: `components/ucb-logo.tsx` (Ucuzcubakkal yazısı), `app/layout.tsx` (font yükleme)
- İki satırlı logoda ikinci satır ("bakkal") harf aralığı açık yazılır.

## Renkler

| Renk | Kod | Nerede |
|---|---|---|
| Pi altını (yazı/amblem) | `#FDBA42` (RGB 253,186,66 — resmî Pi logosundan örneklenmiştir) | Logo yazısı, Pi karosu |
| Mor geçiş başlangıcı | `#3B0764` | Logo hapı |
| Mor geçiş ortası | `#6D28D9` | Logo hapı |
| Mor geçiş sonu | `#9333EA` | Logo hapı |
| Koyu mor (orijinal logo zemini) | `#2B0D4A` | Eski fotoğraf logodan örneklenmiştir |

Geçiş (gradient) tanımı: `linear-gradient(135deg, #3B0764, #6D28D9 55%, #9333EA)` —
sitede `.pi-gradient` sınıfı olarak tanımlıdır (`app/globals.css`).

## Logo Üretim Notu

Logolar, `kurumsal-kimlik/logo-stack.html` şablonunun Chrome ile 1200×1200
ekran görüntüsü alınarak üretilmiştir (saydam sürüm için saydam arka plan bayrağıyla).
Yeniden üretmek için bu HTML dosyasını tarayıcıda açıp ekran görüntüsü almak yeterlidir.

## Hackathon Başvurusu İçin

- Başvuru görselinde **logo-hackathon-saydam.png** (1200×1200, iki satırlı) kullanılmalıdır.
- Beyaz zemin tercih edilirse **logo-hackathon.png** aynı logonun beyaz zeminli hâlidir.
