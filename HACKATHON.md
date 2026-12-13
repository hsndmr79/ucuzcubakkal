# Ucuzcu Bakkal - Pi Hackathon dApp Taslagi

## Uygulama
- **Ad:** Ucuzcu Bakkal
- **Tur:** Pi Browser icinde calisan e-ticaret dApp demosu (tarayici tabanli)
- **Aciklama:** Uygun fiyatli temel gida ve gunluk ihtiyac urunlerini kategoriler, arama ve sepet ile sunan dukkan arayuzu.

## Ozellikler
- Urun listesi (12 ornek urun), kategori filtreleri ve canli arama
- Sepete ekleme sayaci ve toplam tutar takibi
- **Pi ile Ode (demo):** Pi SDK `init` (sandbox) + `createPayment` geri cagrilari hazir

## Uyumluluk
- **Mobil uyumlu:** 720px altinda arama tam genislik, 2 sutunlu urun izgara, en az 44px dokunma hedefleri
- **Tarayici uyumlu:** Tek dosya HTML/CSS/JS, derleme adimi yok; modern tarayicilarda calisir

## Pi Politikalarina Uyum Notlari
- Odeme yalnizca Pi SDK uzerinden baslatilir; normal tarayicida Pi yoksa kullanici Pi Browser'a yonlendirilir (uyari mesaji).
- Demo sandbox modundadir; gercek odeme icin sunucu tarafinda approve/complete dogrulamasi **yapilmalidir**.
- Fiyatlar TL olarak gosterilir; Pi tutari demo kuruyla (TL/100) hesaplanir, canliya almadan once netlestirilmelidir.
- Gizlilik politikasi sayfasi ve alan adi dogrulamasi basvuru oncesi eklenmelidir.

## Calistirma
- `index.html` dosyasini tarayicida acmak yeterlidir.
- Yerel sunucu: projenin kok klasorunde `python -m http.server 8000`

## Klasor Yapisi
- `index.html` - ana sayfa (arama, kategoriler, urunler, sepet)
- `kurumsal-kimlik/` - logo, simge, marka rehberi, onizleme sayfasi
