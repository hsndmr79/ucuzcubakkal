export const CATALOG: Record<string, {
  id: string;
  name: string;
  seller: { id: string; name: string; rating: number; products: number; responseTime: string; verified: boolean };
  price: number;
  originalPrice: number;
  discount: number;
  images: string[];
  rating: number;
  reviews: number;
  stock: number;
  description: string;
  features: string[];
  category: string;
  brand: string;
  freeShip: boolean;
  deliveryDays: string;
}> = {
  "1": {
    id: "1", name: 'iPhone 15 Pro Max Şeffaf Kılıf — MagSafe Uyumlu',
    seller: { id: "s1", name: "TechStore", rating: 4.9, products: 1243, responseTime: "2 saat", verified: true },
    price: 45, originalPrice: 89, discount: 49,
    images: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80&crop=top", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80&crop=bottom"],
    rating: 4.9, reviews: 5621, stock: 148,
    description: "iPhone 15 Pro Max ile tam uyumlu, MagSafe şarjı destekleyen, sararmaya karşı dayanıklı şeffaf silikon kılıf. 4 köşe hava yastığı koruması ile düşme darbelerine karşı maksimum koruma sağlar.",
    features: ["MagSafe uyumlu", "Sararmaz teknoloji", "4 köşe hava yastığı", "1.5mm yükseltilmiş kenarlar", "Wireless şarj uyumlu", "Anti-gres kaplama"],
    category: "Elektronik", brand: "CasePro",
    freeShip: true, deliveryDays: "Bugün sipariş ver, yarın kargoda",
  },
  "2": {
    id: "2", name: "Kadın Yazlık Çiçek Desenli Midi Elbise",
    seller: { id: "s2", name: "FashionHub", rating: 4.8, products: 876, responseTime: "4 saat", verified: true },
    price: 89, originalPrice: 175, discount: 49,
    images: ["https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80", "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80&crop=top"],
    rating: 4.7, reviews: 3287, stock: 52,
    description: "Hafif viskon kumaştan üretilmiş, geniş kesim midi boy yaz elbisesi. Elastik bel detayı ve dökümlü kumaşı ile hem şık hem konforlu bir görünüm sağlar.",
    features: ["%100 Viskon", "El yıkama önerilir", "Elastik bel", "Midi boy (110 cm)", "Regular fit", "2 cep"],
    category: "Giyim & Moda", brand: "FashionHub",
    freeShip: true, deliveryDays: "1-3 iş günü",
  },
};

export const REVIEWS = [
  {
    id: 1, user: "Mehmet K.", country: "TR", flag: "🇹🇷", rating: 5,
    comment: "Harika ürün, açıklamayla birebir uyuşuyor. Çok memnun kaldım, herkese tavsiye ederim.",
    date: "2 gün önce", helpful: 24, verified: true,
    photos: ["https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=200&q=60", "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=200&q=60"],
    sellerReply: "Teşekkür ederiz! Memnuniyetiniz bizim için çok değerli.",
  },
  {
    id: 2, user: "Lucas M.", country: "BR", flag: "🇧🇷", rating: 4,
    comment: "Excellent quality, very happy with my purchase. Fast shipping to Brazil!",
    date: "1 hafta önce", helpful: 17, verified: true,
    photos: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=60"],
    sellerReply: null,
  },
  {
    id: 3, user: "Ali R.", country: "TR", flag: "🇹🇷", rating: 5,
    comment: "Arkadaşıma tavsiye ettim o da aldı. İkimiz de çok beğendik. Kesinlikle tekrar alırım.",
    date: "2 hafta önce", helpful: 31, verified: false,
    photos: [],
    sellerReply: null,
  },
  {
    id: 4, user: "Sarah K.", country: "US", flag: "🇺🇸", rating: 5,
    comment: "Absolutely love it! The craftsmanship is amazing. Will definitely order again.",
    date: "3 hafta önce", helpful: 42, verified: true,
    photos: ["https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=200&q=60", "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=200&q=60&crop=top", "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=200&q=60&crop=bottom"],
    sellerReply: "Thank you Sarah! We're so glad you love it.",
  },
];

export const VARIANTS_CONFIG = [
  {
    name: "Renk",
    type: "color" as const,
    options: [
      { label: "Şeffaf", value: "seffaf", available: true, colorCode: "#E8E8E8" },
      { label: "Siyah", value: "siyah", available: true, colorCode: "#1A1A1A" },
      { label: "Lacivert", value: "lacivert", available: true, colorCode: "#1B3A6B" },
      { label: "Kırmızı", value: "kirmizi", available: false, colorCode: "#C0392B" },
    ],
  },
  {
    name: "Model",
    type: "text" as const,
    options: [
      { label: "iPhone 15 Pro Max", value: "15promax", available: true },
      { label: "iPhone 15 Pro", value: "15pro", available: true },
      { label: "iPhone 15", value: "15", available: true },
      { label: "iPhone 14 Pro Max", value: "14promax", available: false },
    ],
  },
];
