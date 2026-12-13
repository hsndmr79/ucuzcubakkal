import type { ElementType } from "react";
import { Smartphone, Shirt, Home, Dumbbell, BookOpen, Baby, Gem, UtensilsCrossed, Package, Car } from "lucide-react";

export const CATEGORY_MAP: Record<string, {
  name: string;
  description: string;
  gradient: string;
  icon: ElementType;
  count: number;
  subcategories: string[];
}> = {
  "elektronik": {
    name: "Elektronik",
    description: "Telefon, bilgisayar, TV ve daha fazlası — en uygun fiyatlarla",
    gradient: "from-blue-500 to-blue-700",
    icon: Smartphone,
    count: 48320,
    subcategories: ["Cep Telefonu", "Kılıf & Koruyucu", "Şarj Aleti", "Kulaklık", "Powerbank", "Akıllı Saat", "Laptop", "Masaüstü PC", "Tablet", "Monitör", "Klavye & Mouse", "SSD & Bellek", "Akıllı TV", "Soundbar", "Bluetooth Hoparlör", "Projeksiyon", "PlayStation", "Xbox", "Nintendo Switch", "Oyun Kolu", "Oyuncu Monitörü", "VR Gözlük"],
  },
  "giyim-aksesuar": {
    name: "Giyim & Moda",
    description: "Kadın, erkek, çocuk giyim ve aksesuar koleksiyonları",
    gradient: "from-rose-500 to-rose-700",
    icon: Shirt,
    count: 91240,
    subcategories: ["Elbise", "Bluz & Gömlek", "Pantolon & Tayt", "Etek", "Mont & Kaban", "Pijama & İç Giyim", "Erkek T-shirt & Polo", "Erkek Gömlek", "Erkek Pantolon", "Erkek Sweatshirt", "Takım Elbise", "Kız Çocuk", "Erkek Çocuk", "Bebek Kıyafeti", "Spor Ayakkabı", "Topuklu Ayakkabı", "Bot & Çizme", "El Çantası", "Sırt Çantası", "Cüzdan"],
  },
  "ev-dekorasyonu": {
    name: "Ev & Yaşam",
    description: "Mobilya, dekorasyon, mutfak ve bahçe ürünleri",
    gradient: "from-amber-500 to-amber-700",
    icon: Home,
    count: 34180,
    subcategories: ["Koltuk & Kanepe", "Yatak Odası", "Yemek Odası", "Çalışma Masası", "Gardırop", "Raf & Kitaplık", "Tablo & Duvar Sanatı", "Vazo & Saksı", "Mum & Mumluk", "Ayna", "Halı & Kilim", "Yastık & Örtü", "Tencere & Tava", "Kahve Makinesi", "Blender", "Banyo Seti", "Avize", "LED Aydınlatma", "Bahçe Mobilyası"],
  },
  "spor": {
    name: "Spor & Outdoor",
    description: "Spor giyim, fitness ekipmanları ve outdoor malzemeleri",
    gradient: "from-green-500 to-green-700",
    icon: Dumbbell,
    count: 22560,
    subcategories: ["Koşu Ayakkabısı", "Spor Tayt", "Spor Sütyeni", "Forma & Şort", "Spor Çantası", "Dambıl & Halter", "Yoga Matı", "Protein Tozu", "Pilates Aleti", "İp Atlama", "Egzersiz Bandı", "Çadır", "Uyku Tulumu", "Trekking Ayakkabısı", "Su Matarası", "Kamp Ocağı", "Bisiklet", "Bisiklet Kaskı", "Yüzme Gözlüğü", "Mayo", "Kayak"],
  },
  "kitap": {
    name: "Kitap & Hobi",
    description: "Kitap, müzik, sanat malzemeleri ve oyuncaklar",
    gradient: "from-violet-500 to-violet-700",
    icon: BookOpen,
    count: 15890,
    subcategories: ["Roman", "Kişisel Gelişim", "Çocuk Kitabı", "Ders Kitabı", "Biyografi", "Bilim & Teknoloji", "Gitar", "Piyano & Org", "Davul & Perküsyon", "Keman", "Ukulele", "Boyama Seti", "Tuval & Fırça", "Dikiş & Örgü", "Seramik Malzeme", "Kutu Oyunu", "Puzzle", "Satranç", "Lego & Yapboz", "Koleksiyon"],
  },
  "bebek": {
    name: "Anne & Bebek",
    description: "Bebek giyim, arabası, beslenme ve oyuncaklar",
    gradient: "from-pink-500 to-pink-700",
    icon: Baby,
    count: 18720,
    subcategories: ["Yenidoğan (0-3 Ay)", "3-6 Ay", "6-12 Ay", "1-2 Yaş", "Pijama & Tulum", "Çorap & Bere", "Bebek Arabası", "Ana Kucağı", "Bebek Karyolası", "Oto Koltuğu", "Mama Sandalyesi", "Biberon & Emzik", "Mama & Maması", "Bebek Şampuanı", "Islak Mendil", "Bez & Ped", "Eğitici Oyuncak", "Ahşap Oyuncak", "Bebek Yürüteci", "Aktivite Minderi"],
  },
  "mucevher": {
    name: "Mücevher",
    description: "Altın, gümüş, kolye, yüzük ve bilezik koleksiyonları",
    gradient: "from-yellow-500 to-yellow-700",
    icon: Gem,
    count: 9840,
    subcategories: ["Altın Kolye", "Altın Bilezik", "Altın Yüzük", "Altın Küpe", "Altın Kelepçe", "Gümüş Kolye", "Gümüş Bileklik", "Gümüş Yüzük", "Gümüş Küpe", "Pırlanta Yüzük", "Swarovski", "İnci Kolye", "Zirkon Takı", "El Yapımı Takı", "Erkek Saati", "Kadın Saati", "Akıllı Saat", "Saat Kordonu"],
  },
  "market": {
    name: "Süpermarket",
    description: "Gıda, içecek, temizlik ve kişisel bakım ürünleri",
    gradient: "from-teal-500 to-teal-700",
    icon: UtensilsCrossed,
    count: 27430,
    subcategories: ["Bakliyat & Tahıl", "Makarna & Pirinç", "Atıştırmalık", "Çay & Kahve", "Meyve Suyu", "Doğal & Organik", "Şampuan & Saç", "Cilt Bakımı", "Diş Bakımı", "Parfüm", "Deodorant", "Deterjan", "Yüzey Temizleyici", "Çamaşır Ürünleri", "Kağıt Ürünler", "Kedi Maması", "Köpek Maması", "Kedi Kumu", "Evcil Hayvan Oyuncağı"],
  },
  "otomotiv": {
    name: "Otomotiv",
    description: "Araç aksesuarı, yedek parça ve bakım ürünleri",
    gradient: "from-slate-500 to-slate-700",
    icon: Car,
    count: 11540,
    subcategories: ["Araç Tutucu", "Dash Cam", "Araç Şarj Aleti", "Oto Koku", "Araç Minderi", "Güneşlik", "Yaz Lastiği", "Kış Lastiği", "Jant", "Lastik Basınç Ölçer", "Motor Yağı", "Fren Balata", "Hava Filtresi", "Far & Stop", "Silecek", "Akü", "Motosiklet Kaskı", "Motosiklet Eldiveni", "Motosiklet Montu"],
  },
  "el-sanatlari": {
    name: "El Sanatları",
    description: "Seramik, dokuma, ahşap oyma, telkari ve daha fazlası — gerçek el emeği ürünler",
    gradient: "from-amber-400 to-orange-600",
    icon: Package,
    count: 12840,
    subcategories: ["Seramik & Çömlek", "El Dokuma Kilim", "Makramé", "Ahşap Oyma", "Telkari Takı", "Bakır İşleme", "Ebru Sanatı", "Hat Sanatı", "El Nakışı", "Kanaviçe", "Deri İşleme", "Cam Mozaik"],
  },
  "dogal-organik": {
    name: "Doğal & Organik",
    description: "Sertifikalı organik ürünler, bitkisel bakım ve doğal gıda",
    gradient: "from-green-400 to-emerald-700",
    icon: Package,
    count: 8320,
    subcategories: ["Zeytinyağı Sabun", "Bitkisel Şampuan", "Ham Bal", "Organik Çay", "Balmumu Mum", "Uçucu Yağ", "Organik Baharat", "Soğuk Sıkım Yağ", "Kristal & Taş", "Organik Tohum", "Kurutulmuş Meyve"],
  },
  "dijital-rwa": {
    name: "Dijital & RWA",
    description: "Yazılım, dijital içerik, tokenize varlıklar ve freelance hizmetler",
    gradient: "from-indigo-500 to-indigo-700",
    icon: Package,
    count: 5640,
    subcategories: ["Mobil Uygulama", "Online Kurs", "E-Kitap", "Logo & Tasarım", "Web Geliştirme", "SEO Hizmeti", "Tokenize Sanat", "NFT Koleksiyon", "Video İçerik", "Müzik & Ses", "Şablon & Grafik", "Danışmanlık"],
  },
  "teknoloji-mining": {
    name: "Teknoloji & Mining",
    description: "Pi Node ekipmanları, kripto aksesuarlar ve ağ çözümleri",
    gradient: "from-sky-500 to-sky-700",
    icon: Package,
    count: 3180,
    subcategories: ["Raspberry Pi Kit", "SSD & NVMe", "Mini PC", "Hardware Wallet", "VPN Router", "Mesh Wi-Fi", "Güneş Paneli", "LiFePO4 Batarya", "UPS Güç Kaynağı", "NAS Cihazı", "Network Switch", "Seed Phrase Levhası"],
  },
  "ozel-tasarim": {
    name: "Özel Tasarım",
    description: "Kişiye özel, sınırlı üretim ve sanatsal tasarım ürünleri",
    gradient: "from-fuchsia-500 to-fuchsia-700",
    icon: Package,
    count: 4290,
    subcategories: ["Kişiye Özel Takı", "Özel Baskı Kıyafet", "İsme Özel Tablo", "Özel Seramik", "Kişisel Ajanda", "Fotoğraf Ürünleri", "Lazer Kazıma", "3D Baskı", "El Yazısı Hizmet", "Özel Ambalaj"],
  },
  "tumu": {
    name: "Tüm Ürünler",
    description: "Platformumuzdaki tüm ürünleri keşfedin",
    gradient: "from-primary to-orange-600",
    icon: Package,
    count: 314000,
    subcategories: [],
  },
};

export const SEED_PRODUCTS = [
  { id: "1", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",  name: "Wireless Bluetooth Kulaklık Pro",    seller: "TechStore",     price: 89,  originalPrice: 189, discount: 53, rating: 4.9, reviews: 2341, freeShip: true,  tag: "cok-satan" },
  { id: "2", image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80",  name: "Kadın Yazlık Çiçek Elbise",          seller: "FashionHub",    price: 75,  originalPrice: 120, discount: 38, rating: 4.7, reviews: 1876, freeShip: true,  tag: "indirim"   },
  { id: "3", image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80",  name: "Robot Süpürge Akıllı Haritalama",     seller: "HomeBot",       price: 299, originalPrice: 599, discount: 50, rating: 4.8, reviews: 4210, freeShip: true,  tag: "flash"     },
  { id: "4", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",  name: "Erkek Spor Koşu Ayakkabısı",         seller: "SportZone",     price: 125, originalPrice: 249, discount: 50, rating: 4.8, reviews: 1543, freeShip: false, tag: "indirim"   },
  { id: "5", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",  name: "Hakiki Deri Kadın El Çantası",        seller: "LeatherCo",     price: 149, originalPrice: 280, discount: 47, rating: 4.8, reviews: 1254, freeShip: true,  tag: "cok-satan" },
  { id: "6", image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",  name: "Akıllı Saat Fitness GPS",             seller: "SmartGear",     price: 175, originalPrice: 320, discount: 45, rating: 4.9, reviews: 3102, freeShip: true,  tag: "yeni"      },
  { id: "7", image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",  name: "Yoga Matı Anti-Kayma",                seller: "SportZone",     price: 55,  originalPrice: 75,  discount: 27, rating: 4.7, reviews: 2109, freeShip: false, tag: "indirim"   },
  { id: "8", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",  name: "Kahve Makinesi Tam Otomatik",         seller: "KahveDünyası",  price: 420, originalPrice: 599, discount: 30, rating: 4.9, reviews: 8743, freeShip: true,  tag: "cok-satan" },
  { id: "9", image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",  name: "Erkek Slim Fit Takım Elbise",         seller: "FashionHub",    price: 210, originalPrice: 399, discount: 47, rating: 4.6, reviews: 943,  freeShip: true,  tag: "indirim"   },
  { id: "10", image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80", name: "Oyuncu Kulaklığı RGB 7.1",            seller: "GamerZone",     price: 199, originalPrice: 299, discount: 33, rating: 4.8, reviews: 2876, freeShip: false, tag: "yeni"      },
  { id: "11", image: "https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=800&q=80", name: "Çocuk Ahşap Puzzle 500 Parça",        seller: "KidsToys",      price: 35,  originalPrice: 55,  discount: 36, rating: 4.9, reviews: 4521, freeShip: true,  tag: "yeni"      },
  { id: "12", image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80", name: "Güneş Gözlüğü UV400 Polarize",        seller: "OpticPlus",     price: 75,  originalPrice: 120, discount: 38, rating: 4.7, reviews: 1876, freeShip: false, tag: "indirim"   },
  { id: "13", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80", name: "Bluetooth Hoparlör Suya Dayanıklı",   seller: "TechStore",     price: 129, originalPrice: 199, discount: 35, rating: 4.8, reviews: 3240, freeShip: true,  tag: "cok-satan" },
  { id: "14", image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80", name: "Bebek Arabası 3'ü 1 Arada",           seller: "KidsToys",      price: 499, originalPrice: 799, discount: 38, rating: 4.9, reviews: 1240, freeShip: true,  tag: "yeni"      },
  { id: "15", image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80", name: "Mutfak Robot Çok Fonksiyonlu",        seller: "HomeBot",       price: 350, originalPrice: 550, discount: 36, rating: 4.7, reviews: 2870, freeShip: true,  tag: "cok-satan" },
  { id: "16", image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80", name: "Dağ Bisikleti 21 Vites",              seller: "SportZone",     price: 750, originalPrice: 1200,discount: 38, rating: 4.8, reviews: 654,  freeShip: false, tag: "indirim"   },
];

export const TAG_LABELS: Record<string, { label: string; cls: string }> = {
  flash:      { label: "Flash",     cls: "bg-destructive text-destructive-foreground" },
  indirim:    { label: "İndirim",   cls: "bg-destructive/90 text-white" },
  "cok-satan":{ label: "Çok Satan", cls: "bg-primary text-primary-foreground" },
  yeni:       { label: "Yeni",      cls: "bg-green-600 text-white" },
};
