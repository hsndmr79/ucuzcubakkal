"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingBag,
  Heart,
  Star,
  Truck,
  Shield,
  RefreshCw,
  Smartphone,
  Shirt,
  Home,
  Dumbbell,
  BookOpen,
  Baby,
  Gem,
  UtensilsCrossed,
  ChevronRight,
  ChevronLeft,
  Zap,
  Store,
  Clock,
  Loader2,
  HandMetal,
  Leaf,
  Sparkles,
  ArrowRight,
  Flame,
  BadgeCheck,
  ShieldCheck,
  TrendingDown,
  Percent,
  Compass,
  Ticket,
  User,
  Footprints,
  RotateCcw,
  Package,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Header } from "@/components/header";
import { cn } from "@/lib/utils";
import { UYE_PUAN, UYE_KARGODA_SAYI } from "@/lib/uye-araclar";
import {
  HIKAYE_MAGAZALARI,
  seedDurumlar,
  durumlariYukle,
  magazaDurumlari,
  takipEdilenMagazaIdleri,
  goreceliZaman,
  type MagazaDurum,
} from "@/lib/durumlar";

const QuickViewModal = dynamic(() => import("@/components/quick-view-modal").then(m => ({ default: m.QuickViewModal })), { ssr: false });
const RecentlyViewed = dynamic(() => import("@/components/recently-viewed").then(m => ({ default: m.RecentlyViewed })), { ssr: false });

/* ─────────────────────── MOCK DATA ─────────────────────── */

const CATEGORIES = [
  { name: "Kadın", img: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=400&q=80",            icon: Shirt,           slug: "giyim-aksesuar", color: "bg-rose-50     dark:bg-rose-950/40",     iconColor: "text-rose-600     dark:text-rose-400",     ring: "ring-rose-200     dark:ring-rose-800" },
  { name: "Erkek", img: "https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=400&q=80",            icon: User,            slug: "giyim-aksesuar", color: "bg-blue-50     dark:bg-blue-950/40",     iconColor: "text-blue-600     dark:text-blue-400",     ring: "ring-blue-200     dark:ring-blue-800" },
  { name: "Anne & Çocuk", img: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400&q=80",     icon: Baby,            slug: "bebek",          color: "bg-pink-50     dark:bg-pink-950/40",     iconColor: "text-pink-600     dark:text-pink-400",     ring: "ring-pink-200     dark:ring-pink-800" },
  { name: "Ev & Mobilya", img: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400&q=80",     icon: Home,            slug: "ev-dekorasyonu", color: "bg-orange-50   dark:bg-orange-950/40",   iconColor: "text-orange-600   dark:text-orange-400",   ring: "ring-orange-200   dark:ring-orange-800" },
  { name: "Süpermarket", img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80",      icon: UtensilsCrossed, slug: "market",         color: "bg-green-50    dark:bg-green-950/40",    iconColor: "text-green-600    dark:text-green-400",    ring: "ring-green-200    dark:ring-green-800" },
  { name: "Kozmetik", img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=400&q=80",         icon: Sparkles,        slug: "dogal-organik",  color: "bg-fuchsia-50  dark:bg-fuchsia-950/40",  iconColor: "text-fuchsia-600  dark:text-fuchsia-400",  ring: "ring-fuchsia-200  dark:ring-fuchsia-800" },
  { name: "Ayakkabı & Çanta", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80", icon: Footprints,      slug: "giyim-aksesuar", color: "bg-purple-50   dark:bg-purple-950/40",   iconColor: "text-primary",                               ring: "ring-purple-200   dark:ring-purple-800" },
  { name: "Elektronik", img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",       icon: Smartphone,      slug: "elektronik",     color: "bg-sky-50      dark:bg-sky-950/40",      iconColor: "text-sky-600      dark:text-sky-400",      ring: "ring-sky-200      dark:ring-sky-800" },
  { name: "Spor & Outdoor", img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80",   icon: Dumbbell,        slug: "spor",           color: "bg-lime-50     dark:bg-lime-950/40",    iconColor: "text-lime-600     dark:text-lime-400",     ring: "ring-lime-200     dark:ring-lime-800" },
  { name: "Mücevher & Saat", img: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=400&q=80",  icon: Gem,             slug: "mucevher",       color: "bg-yellow-50   dark:bg-yellow-950/40",   iconColor: "text-yellow-600   dark:text-yellow-400",   ring: "ring-yellow-200   dark:ring-yellow-800" },
  { name: "Kitap & Hobi", img: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=400&q=80",     icon: BookOpen,        slug: "kitap",          color: "bg-indigo-50   dark:bg-indigo-950/40",   iconColor: "text-indigo-600   dark:text-indigo-400",   ring: "ring-indigo-200   dark:ring-indigo-800" },
  { name: "El Sanatları", img: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=400&q=80",     icon: HandMetal,       slug: "el-sanatlari",   color: "bg-amber-50    dark:bg-amber-950/40",    iconColor: "text-amber-600    dark:text-amber-400",    ring: "ring-amber-200    dark:ring-amber-800" },
];

const HERO_BANNERS = [
  {
    id: 1,
    badge:    "Büyük İndirim Günleri",
    title:    "Sepette Ekstra %5 İndirim",
    subtitle: "Tüm siparişlerde geçerli fırsatları kaçırmayın",
    cta:      "Kampanyalara Git",
    href:     "/kampanyalar",
    from:     "#3B0764", to: "#6D28D9",
    img:      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=80",
  },
  {
    id: 2,
    badge:    "Hızlı Teslimat",
    title:    "Aynı Gün Kargoya Teslim",
    subtitle: "Kolay iade ve güvenli alışveriş seçenekleriyle",
    cta:      "Alışverişe Başla",
    href:     "/kategoriler",
    from:     "#581C87", to: "#9333EA",
    img:      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80",
  },
  {
    id: 3,
    badge:    "Yeni Gelenler",
    title:    "Milyonlarca Ürün Tek Yerde",
    subtitle: "Elektronikten modaya her şey Ucuzcubakkal'da",
    cta:      "Keşfetmeye Başla",
    href:     "/kategoriler",
    from:     "#4C1D95", to: "#7C3AED",
    img:      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&q=80",
  },
];

const FLASH_SALE_PRODUCTS = [
  { id:"f1", name:"Wireless Kulaklık Pro",   seller:"TechStore",  price:89,  originalPrice:189, discount:53, rating:4.7, reviews:2341, image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",  badge:"flash" },
  { id:"f2", name:"Spor Koşu Ayakkabısı",    seller:"SportZone",  price:125, originalPrice:249, discount:50, rating:4.8, reviews:1876, image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",  badge:"flash" },
  { id:"f3", name:"Erkek Slim Fit Takım",    seller:"ModaHouse",  price:210, originalPrice:399, discount:47, rating:4.6, reviews:943,  image:"https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",     badge:"flash" },
  { id:"f4", name:"Akıllı Saat Fitness",     seller:"SmartGear",  price:175, originalPrice:320, discount:45, rating:4.9, reviews:3102, image:"https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",      badge:"flash" },
  { id:"f5", name:"Deri Çanta Kadın",        seller:"LeatherCo",  price:149, originalPrice:280, discount:47, rating:4.8, reviews:1254, image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",     badge:"flash" },
  { id:"f6", name:"Robot Süpürge",           seller:"HomeBot",    price:299, originalPrice:599, discount:50, rating:4.7, reviews:4210, image:"https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80",   badge:"flash" },
  { id:"f7", name:"Kompakt Fotoğraf Makinesi 4K", seller:"TechStore", price:240, originalPrice:420, discount:43, rating:4.7, reviews:987,  image:"https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80",  badge:"flash" },
  { id:"f8", name:"Deri Omuz Çantası Kadın",    seller:"ModaHouse", price:135, originalPrice:260, discount:48, rating:4.8, reviews:1102, image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",  badge:"flash" },
];

const FEATURED_PRODUCTS = [
  { id:"1",  name:"iPhone 15 Pro Max Kılıf",   seller:"CasePro",       price:45,  originalPrice:45,  discount:0,  rating:4.9, reviews:5621, image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",    badge:"yeni",      freeShip:true  },
  { id:"2",  name:"Kadın Yazlık Elbise",        seller:"FashionHub",    price:89,  originalPrice:120, discount:26, rating:4.7, reviews:3287, image:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80",   badge:"indirim",   freeShip:true  },
  { id:"3",  name:"Yoga Matı Kaymaz",           seller:"YogaWorld",     price:55,  originalPrice:75,  discount:27, rating:4.8, reviews:2109, image:"https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",     badge:"indirim",   freeShip:false },
  { id:"4",  name:"Kahve Makinesi Otomatik",    seller:"KahveDünyası", price:420, originalPrice:599, discount:30, rating:4.9, reviews:8743, image:"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",    badge:"cok-satan", freeShip:true  },
  { id:"5",  name:"Erkek Deri Mont",            seller:"LeatherCo",     price:350, originalPrice:499, discount:30, rating:4.6, reviews:1432, image:"https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",     badge:"indirim",   freeShip:true  },
  { id:"6",  name:"Oyuncu Kulaklığı RGB",       seller:"GamerZone",     price:199, originalPrice:299, discount:33, rating:4.8, reviews:2876, image:"https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80",   badge:"cok-satan", freeShip:false },
  { id:"7",  name:"Çocuk Puzzle 500 Parça",    seller:"KidsToys",      price:35,  originalPrice:55,  discount:36, rating:4.9, reviews:4521, image:"https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=800&q=80",   badge:"yeni",      freeShip:true  },
  { id:"8",  name:"Güneş Gözlüğü UV400",      seller:"OpticPlus",     price:75,  originalPrice:120, discount:38, rating:4.7, reviews:1876, image:"https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",  badge:"indirim",   freeShip:false },
  { id:"13", name:"Dizüstü Bilgisayar 14 inç", seller:"Teknoloji Dünyası", price:899, originalPrice:1299, discount:31, rating:4.8, reviews:3210, image:"https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80",  badge:"cok-satan",  freeShip:true  },
  { id:"14", name:"Klasik Kol Saati",         seller:"SaatTur",        price:320, originalPrice:450,  discount:29, rating:4.9, reviews:1876, image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",   badge:"yeni",       freeShip:true  },
  { id:"15", name:"Parfüm 100ml",             seller:"BeautyShop",    price:145, originalPrice:230,  discount:37, rating:4.7, reviews:2450, image:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",   badge:"indirim",    freeShip:false },
  { id:"16", name:"Makyaj Fırça Seti 12'li",  seller:"BeautyShop",    price:65,  originalPrice:110,  discount:41, rating:4.8, reviews:3102, image:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80",   badge:"yeni",       freeShip:true  },
  { id:"17", name:"Bluetooth Hoparlör",       seller:"SesDükkanı",     price:85,  originalPrice:150,  discount:43, rating:4.6, reviews:1540, image:"https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80",   badge:"indirim",    freeShip:true  },
  { id:"18", name:"Evde Spor Seti",           seller:"SportZone",     price:70,  originalPrice:115,  discount:39, rating:4.7, reviews:1120, image:"https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80",   badge:"yeni",       freeShip:true  },
];

const SELLERS = [
  { id:"s1", name:"TechStore",  rating:4.9, products:1243, verified:true, color:"bg-blue-500"  },
  { id:"s2", name:"FashionHub", rating:4.8, products:876,  verified:true, color:"bg-rose-500"  },
  { id:"s3", name:"HomeBot",    rating:4.7, products:432,  verified:true, color:"bg-amber-500" },
  { id:"s4", name:"SportZone",  rating:4.9, products:654,  verified:true, color:"bg-green-600" },
  { id:"s5", name:"Teknoloji Dünyası", rating:4.8, products:980, verified:true, color:"bg-sky-600" },
  { id:"s6", name:"ModaCenter", rating:4.7, products:760, verified:true, color:"bg-fuchsia-500" },
];

const ALL_PRODUCTS = [
  ...FEATURED_PRODUCTS,
  ...FLASH_SALE_PRODUCTS,
  { id:"9",  name:"El Yapımı Seramik Kupa",   seller:"SeramikAtölye", price:25,  originalPrice:35,  discount:29, rating:4.9, reviews:812,  image:"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80", badge:"yeni",      freeShip:true  },
  { id:"10", name:"Organik Zeytinyağı Sabunu", seller:"DoğalSabun",   price:12,  originalPrice:18,  discount:33, rating:4.8, reviews:1540, image:"https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80",   badge:"cok-satan", freeShip:true  },
  { id:"11", name:"El Dokuma Kilim 80x150",   seller:"HalıDükkânı",  price:280, originalPrice:380, discount:26, rating:4.7, reviews:320,  image:"https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=800&q=80",   badge:"indirim",   freeShip:false },
  { id:"12", name:"Bakır Telkari Küpe",       seller:"TelkariUsta",  price:45,  originalPrice:65,  discount:31, rating:4.9, reviews:670,  image:"https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80",    badge:"yeni",      freeShip:true  },
];

const PAGE_SIZE = 8;
type Product = (typeof ALL_PRODUCTS)[0];

/* ──────────────────── HeroCarousel ──────────────────── */
function HeroCarousel() {
  const [active, setActive] = useState(0);
  const touchStartX         = useRef(0);
  const intervalRef         = useRef<ReturnType<typeof setInterval> | null>(null);
  const total               = HERO_BANNERS.length;

  const goTo = useCallback((idx: number) => setActive(((idx % total) + total) % total), [total]);

  useEffect(() => {
    intervalRef.current = setInterval(() => setActive((a) => (a + 1) % total), 5000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [total]);

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd   = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? active + 1 : active - 1);
  };

  return (
    <div
      className="relative overflow-hidden rounded-2xl select-none touch-pan-y"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{ minHeight: "220px" }}
    >
      {HERO_BANNERS.map((b, i) => (
        <div
          key={b.id}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-opacity duration-500 ${i === active ? "opacity-100 z-10" : "opacity-0 z-0"}`}
          style={{ background: `linear-gradient(135deg, ${b.from}, ${b.to})` }}
        >
          {/* Background image */}
          <Image
            src={b.img}
            alt=""
            aria-hidden
            fill
            priority={i === 0}
            sizes="100vw"
            className="object-cover mix-blend-overlay opacity-20"
          />

          {/* Subtle bottom fade */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/50 to-transparent" />

          {/* Content — bottom aligned for thumb reach */}
          <div className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-5 sm:px-16 sm:pb-8 sm:pt-8 z-10">
            <span className="inline-block bg-white/20 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mb-2 backdrop-blur-sm">
              {b.badge}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight text-balance mb-1">
              {b.title}
            </h2>
            <p className="text-sm text-white/80 mb-4 text-balance">{b.subtitle}</p>
            <Link href={b.href}>
              <Button
                size="sm"
                className="bg-white text-foreground font-bold hover:bg-white/90 rounded-xl h-10 px-5 text-sm gap-1.5"
              >
                {b.cta} <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      ))}

      {/* Dot indicators */}
      <div className="absolute bottom-4 right-5 z-20 flex gap-1.5">
        {HERO_BANNERS.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Banner ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${i === active ? "w-6 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40"}`}
          />
        ))}
      </div>

      {/* Arrows — sm+ */}
      <button
        onClick={() => goTo(active - 1)}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 hidden sm:flex h-9 w-9 rounded-full bg-black/30 hover:bg-black/50 items-center justify-center backdrop-blur-sm transition-colors"
        aria-label="Onceki banner"
      >
        <ChevronLeft className="h-5 w-5 text-white" />
      </button>
      <button
        onClick={() => goTo(active + 1)}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 hidden sm:flex h-9 w-9 rounded-full bg-black/30 hover:bg-black/50 items-center justify-center backdrop-blur-sm transition-colors"
        aria-label="Sonraki banner"
      >
        <ChevronRight className="h-5 w-5 text-white" />
      </button>
    </div>
  );
}

/* ──────────────────── FlashCountdown ──────────────────── */
function FlashCountdown() {
  const [time, setTime] = useState({ h: 5, m: 42, s: 17 });
  useEffect(() => {
    const t = setInterval(() => {
      setTime((prev) => {
        let { h, m, s } = prev;
        if (s > 0) return { h, m, s: s - 1 };
        if (m > 0) return { h, m: m - 1, s: 59 };
        if (h > 0) return { h: h - 1, m: 59, s: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-0.5 font-mono text-xs font-bold">
      {[pad(time.h), pad(time.m), pad(time.s)].map((v, i) => (
        <span key={i} className="flex items-center">
          <span className="bg-white/20 text-white rounded px-1.5 py-0.5">{v}</span>
          {i < 2 && <span className="text-white/70 mx-0.5">:</span>}
        </span>
      ))}
    </div>
  );
}

/* ──────────────────── ProductCard ──────────────────── */
function ProductCard({ product }: { product: Product }) {
  const [fav,   setFav]   = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem }       = useCart();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({ productId: Number(product.id), name: product.name, artisan: product.seller, price: product.price, quantity: 1, image: product.image });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const badgeMap: Record<string, { label: string; cls: string }> = {
    flash:      { label: "Flash",    cls: "bg-destructive text-destructive-foreground" },
    indirim:    { label: `%${product.discount}`, cls: "bg-destructive text-destructive-foreground" },
    "cok-satan":{ label: "Çok Satan",cls: "bg-primary text-primary-foreground" },
    yeni:       { label: "Yeni",     cls: "bg-green-600 text-white" },
  };
  const badge = product.badge ? badgeMap[product.badge] : null;

  return (
    <Link href={`/urun/${product.id}`}>
      <Card className="overflow-hidden group cursor-pointer border-border hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 bg-card h-full flex flex-col">
        {/* Image */}
        <div className="relative aspect-[4/5] overflow-hidden bg-muted flex-shrink-0">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            onError={(e) => { const t = e.currentTarget; if (!t.src.endsWith(".svg")) t.src = `/urunler/${product.id}.svg`; }}
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {badge && (
            <Badge className={`absolute top-2 left-2 text-[10px] px-1.5 py-0.5 font-bold rounded-md ${badge.cls}`}>
              {badge.label}
            </Badge>
          )}
          {"freeShip" in product && Boolean((product as any).freeShip) && (
            <div className="absolute bottom-2 left-2 bg-card/90 backdrop-blur-sm text-[10px] font-bold text-foreground px-1.5 py-0.5 rounded-md flex items-center gap-1">
              <Truck className="h-3 w-3 text-primary" />
              Kargo Bedava
            </div>
          )}
          {/* Fav button — always visible on touch for mobile */}
          <button
            className="absolute top-2 right-2 bg-card/90 backdrop-blur-sm rounded-full p-1.5 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            onClick={(e) => { e.preventDefault(); setFav(!fav); }}
            aria-label={fav ? "Favorilerden cikar" : "Favorilere ekle"}
          >
            <Heart className={`h-3.5 w-3.5 ${fav ? "fill-destructive text-destructive" : "text-foreground"}`} />
          </button>
        </div>

        <CardContent className="p-2.5 flex flex-col gap-1 flex-1">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-foreground truncate">
            <span className="truncate">{product.seller}</span>
            <BadgeCheck className="h-3 w-3 text-primary flex-shrink-0" />
          </p>
          <h4 className="text-sm font-medium line-clamp-2 leading-snug text-balance flex-1">{product.name}</h4>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400 flex-shrink-0" />
            <span className="text-xs font-semibold">{product.rating}</span>
            <span className="text-[10px] text-muted-foreground">({product.reviews.toLocaleString("tr-TR")})</span>
          </div>
          <div className="flex items-center justify-between gap-1 mt-auto pt-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black text-primary">{product.price}π</span>
              {product.discount > 0 && (
                <span className="text-[11px] text-muted-foreground line-through">{product.originalPrice}π</span>
              )}
            </div>
            <Button
              size="sm"
              className={`h-7 text-xs px-2.5 flex-shrink-0 rounded-lg font-semibold ${added ? "bg-green-600 hover:bg-green-700" : ""}`}
              onClick={handleAdd}
            >
              {added ? "Eklendi" : "Ekle"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

/* ──────────────────── Page ──────────────────── */
export default function HomePage() {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [visibleCount, setVisibleCount]         = useState(PAGE_SIZE);
  const [loadingMore,  setLoadingMore]          = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const { isLoggedIn, user } = useAuth();

  // Günün Fırsatı: günün ürününe gece yarısına kadar canlı geri sayım
  const [gunBitis] = useState(() => {
    const d = new Date();
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  });
  const [simdiTick, setSimdiTick] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setSimdiTick(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);
  const gununFirsati = FLASH_SALE_PRODUCTS[Math.floor(Date.now() / 86400000) % FLASH_SALE_PRODUCTS.length];
  const kalanSn = Math.max(0, Math.floor((gunBitis - simdiTick) / 1000));
  const gunSayim = `${String(Math.floor(kalanSn / 3600)).padStart(2, "0")}:${String(Math.floor((kalanSn % 3600) / 60)).padStart(2, "0")}:${String(kalanSn % 60).padStart(2, "0")}`;

  // DB ürünleri + hızlı tekrar sipariş (gerçek veri; yoksa demo ürünler)
  const { addItem } = useCart();
  const [dbUrunleri, setDbUrunleri] = useState<Array<{ id: string; name: string; seller: string; price: number; originalPrice: number; discount: number; rating: number; reviews: number; image: string; badge: string }>>([]);
  const [hizliKalemler, setHizliKalemler] = useState<Array<{ name: string; price: number; image?: string }>>([]);
  useEffect(() => {
    fetch("/api/db/urunler")
      .then((r) => r.json())
      .then((j) => {
        if (j?.ok && Array.isArray(j.urunler)) {
          setDbUrunleri(
            j.urunler
              .filter((p: any) => p.status === "active")
              .map((p: any) => ({
                id: String(p.id),
                name: p.name,
                seller: p.seller_name || "Satıcı",
                price: Number(p.price) || 0,
                originalPrice: Number(p.price) || 0,
                discount: 0,
                rating: Number(p.rating) || 0,
                reviews: Number(p.sold) || 0,
                image: p.image || "",
                badge: "yeni",
              }))
          );
        }
      })
      .catch(() => {});
    fetch("/api/db/siparisler")
      .then((r) => r.json())
      .then((j) => {
        const sonTeslim = j?.ok && Array.isArray(j.siparisler) ? [...j.siparisler].reverse().find((o: any) => o.status === "delivered") : null;
        const kalemler = (sonTeslim?.items || []).map((i: any) => ({
          name: i.name || i.product_name || "Ürün",
          price: Number(i.price) || 0,
          image: i.image || undefined,
        }));
        setHizliKalemler(kalemler.length ? kalemler : [{ name: "Seramik Vazo - Turkuaz", price: 104 }]);
      })
      .catch(() => setHizliKalemler([{ name: "Seramik Vazo - Turkuaz", price: 104 }]));
  }, []);
  const tumUrunler = useMemo(() => {
    const dbIds = new Set(dbUrunleri.map((p) => p.id));
    return [...dbUrunleri, ...ALL_PRODUCTS.filter((p) => !dbIds.has(p.id))];
  }, [dbUrunleri]);
  const hizliEkle = (i: { name: string; price: number; image?: string }) => {
    const pid = Math.abs(i.name.split("").reduce((s, c) => s + c.charCodeAt(0), 0)) || 1;
    addItem({ productId: pid, name: i.name, artisan: "Mağaza", price: i.price, quantity: 1, image: i.image || "" });
  };

  // Hikâyeler çubuğu + kişisel karşılama şeridi (demo)
  const [acikHikaye, setAcikHikaye] = useState<string | null>(null);
  const [gorulenler, setGorulenler] = useState<string[]>([]);
  // Satıcı hikâye halkaları: takip edilen + durumu olan mağazalardan kurulur.
  // Takip listesi boşsa demo mağazalar gösterilir (çubuk boş kalmasın diye).
  const [durumlar, setDurumlar] = useState<MagazaDurum[]>(() => seedDurumlar());
  const [takipIdler, setTakipIdler] = useState<string[]>([]);
  useEffect(() => {
    setDurumlar(durumlariYukle());
    setTakipIdler(takipEdilenMagazaIdleri());
  }, []);
  const durumluMagazalar = HIKAYE_MAGAZALARI.filter((m) => durumlar.some((d) => d.magazaId === m.id));
  const takipHalkalari = durumluMagazalar.filter((m) => takipIdler.includes(m.id));
  const halkaMagazalari = takipHalkalari.length ? takipHalkalari : durumluMagazalar;

  const hikayeler: Array<{ id: string; baslik: string; harf?: string }> = [
    { id: "gunun", baslik: "Günün Fırsatı" },
    { id: "flash", baslik: "Flaş İndirim" },
    { id: "yeni", baslik: "Yeni Gelenler" },
    { id: "fiyatini", baslik: "Fiyatını Söyle" },
    ...halkaMagazalari.map((m) => ({ id: `magaza-${m.id}`, baslik: m.ad, harf: m.harf })),
  ];
  const hikayeAc = (id: string) => {
    setAcikHikaye(id);
    setGorulenler((p) => (p.includes(id) ? p : [...p, id]));
  };
  const hikayeIkon = (id: string) => {
    switch (id) {
      case "gunun": return Zap;
      case "flash": return Flame;
      case "yeni": return Sparkles;
      case "fiyatini": return Percent;
      default: return null;
    }
  };
  const selamlama = (() => {
    const s = new Date().getHours();
    return s < 12 ? "Günaydın" : s < 18 ? "İyi günler" : "İyi akşamlar";
  })();
  const kisiAdi = user?.name?.split(" ")[0] ?? user?.piUsername ?? "";

  const urunSatiri = (p: (typeof ALL_PRODUCTS)[number]) => (
    <Link key={p.id} href={`/urun/${p.id}`} onClick={() => setAcikHikaye(null)} className="flex items-center gap-3 rounded-2xl border border-border p-2.5 hover:bg-muted/50 transition">
      <Image src={p.image} alt={p.name} width={48} height={48} className="h-12 w-12 rounded-xl object-cover flex-shrink-0" />
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-bold leading-tight line-clamp-2">{p.name}</span>
        <span className="block text-[11px] text-muted-foreground">{p.seller}</span>
      </span>
      <span className="text-right flex-shrink-0">
        <span className="block font-black text-primary">{p.price}π</span>
        {p.originalPrice > p.price && <span className="block text-[11px] text-muted-foreground line-through">{p.originalPrice}π</span>}
      </span>
    </Link>
  );

  const hikayeIcerik = (id: string) => {
    if (id === "gunun") {
      return (
        <div>
          <div className="relative h-52 w-full">
            <Image src={gununFirsati.image} alt={gununFirsati.name} fill sizes="(max-width: 640px) 100vw, 384px" className="object-cover" />
          </div>
          <div className="p-4">
            <p className="font-black text-base leading-snug">{gununFirsati.name}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {gununFirsati.seller} · ★ {gununFirsati.rating} ({gununFirsati.reviews} yorum)
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="font-black text-primary text-2xl">{gununFirsati.price}π</span>
              <span className="text-sm text-muted-foreground line-through">{gununFirsati.originalPrice}π</span>
              <span className="text-[10px] font-black bg-destructive text-destructive-foreground rounded-md px-1.5 py-0.5">-%{gununFirsati.discount}</span>
              <span className="ml-auto text-xs font-black tabular-nums bg-primary/10 text-primary rounded-full px-2.5 py-1">Bitiş: {gunSayim}</span>
            </div>
            <Link href={`/urun/${gununFirsati.id}`} onClick={() => setAcikHikaye(null)} className="block mt-4 text-center pi-gradient text-white font-black rounded-full py-3">
              Fırsatı Yakala
            </Link>
          </div>
        </div>
      );
    }
    if (id === "flash") {
      return (
        <div className="p-4">
          <p className="font-black flex items-center gap-2">
            <Flame className="h-5 w-5 text-destructive" /> Flaş İndirim
          </p>
          <p className="text-xs text-muted-foreground mt-1 mb-3">
            Bugün fiyatı düşenler tükenmeden yakala. Bitiş: <span className="tabular-nums font-bold">{gunSayim}</span>
          </p>
          <div className="space-y-2">{FLASH_SALE_PRODUCTS.slice(0, 3).map((p) => urunSatiri(p))}</div>
          <Link href="/kampanyalar" onClick={() => setAcikHikaye(null)} className="block mt-4 text-center pi-gradient text-white font-black rounded-full py-3">
            Tüm Flaş Ürünler
          </Link>
        </div>
      );
    }
    if (id === "yeni") {
      return (
        <div className="p-4">
          <p className="font-black flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Yeni Gelenler
          </p>
          <p className="text-xs text-muted-foreground mt-1 mb-3">Taze fırsatları ilk sen keşfet.</p>
          <div className="space-y-2">{FEATURED_PRODUCTS.filter((p) => p.badge === "yeni").slice(0, 3).map((p) => urunSatiri(p))}</div>
        </div>
      );
    }
    if (id === "fiyatini") {
      return (
        <div className="p-4 text-center">
          <div className="mx-auto h-16 w-16 rounded-full pi-gradient text-white flex items-center justify-center">
            <Percent className="h-8 w-8" />
          </div>
          <p className="font-black text-lg mt-3">Fiyatını Sen Söyle</p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            Bütçeni yaz, satıcılar senin için yarışsın. En ucuz teklifi kabul et; paran Güvenli Emanet&apos;te güvende bekler.
          </p>
          <Link href="/fiyatini-soyle" onClick={() => setAcikHikaye(null)} className="block mt-4 pi-gradient text-white font-black rounded-full py-3">
            Teklif Ver
          </Link>
        </div>
      );
    }
    if (id.startsWith("magaza-")) {
      const magazaId = id.slice("magaza-".length);
      const magaza = HIKAYE_MAGAZALARI.find((m) => m.id === magazaId);
      const urun = ALL_PRODUCTS.find((p) => p.id === magaza?.urunId);
      const liste = magazaDurumlari(durumlar, magazaId);
      return (
        <div className="p-4">
          <div className="flex items-center gap-3">
            <span className="h-12 w-12 rounded-full bg-gradient-to-tr from-amber-400 via-fuchsia-500 to-violet-600 text-white font-black flex items-center justify-center text-lg flex-shrink-0">
              {magaza?.harf}
            </span>
            <div>
              <p className="font-black">{magaza?.tamAd}</p>
              <p className="text-xs text-muted-foreground">{magaza?.uzmanlik}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mt-3">&ldquo;{magaza?.hikaye}&rdquo;</p>
          {liste.length > 0 && (
            <div className="mt-4">
              <p className="text-[11px] font-black uppercase tracking-wide text-muted-foreground mb-2">Güncellemeler</p>
              <div className="space-y-2">
                {liste.slice(0, 3).map((d) => (
                  <div key={d.id} className="rounded-2xl border border-border p-3">
                    <p className="text-sm leading-relaxed">{d.metin}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">{goreceliZaman(d.tarih)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {urun && <div className="mt-3">{urunSatiri(urun)}</div>}
        </div>
      );
    }
    return null;
  };

  // IntersectionObserver — infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleCount < tumUrunler.length) {
          setLoadingMore(true);
          setTimeout(() => {
            setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, tumUrunler.length));
            setLoadingMore(false);
          }, 800);
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleCount, tumUrunler.length]);

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky header — bileşen kendi sticky mantığını yönetiyor */}
      <Header />

      <main className="pb-20">
        <h1 className="sr-only">Ucuzcubakkal — Pi (π) ile Alışverişin Pazaryeri</h1>

        {/* ── Kişisel karşılama şeridi ── */}
        <section className="px-4 pt-3">
          <div className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center gap-3">
            <Image src="/asistan-profil.jpg" alt="Umay" width={44} height={44} priority className="h-11 w-11 rounded-full object-cover ring-2 ring-primary/30 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-black text-sm leading-tight truncate">
                {selamlama}
                {kisiAdi ? ` ${kisiAdi}` : ""}!
              </p>
              <p className="text-xs text-muted-foreground leading-snug">
                {isLoggedIn
                  ? `${UYE_PUAN.toLocaleString("tr-TR")} puan • ${UYE_KARGODA_SAYI} aktif siparişin var`
                  : "Giriş yap; puanların ve siparişlerin burada görünsün."}
              </p>
            </div>
            <Link href={isLoggedIn ? "/profil" : "/giris"} className="pi-gradient text-white text-xs font-black px-3.5 py-2 rounded-full flex-shrink-0 active:scale-95 transition">
              {isLoggedIn ? "Panelim" : "Giriş Yap"}
            </Link>
          </div>
        </section>

        {/* ── Hikâyeler çubuğu ── */}
        <section className="pt-4" aria-label="Hikâyeler">
          <div className="flex gap-4 overflow-x-auto px-4 pb-1 scrollbar-hide">
            {hikayeler.map((h) => {
              const Icon = hikayeIkon(h.id);
              const goruldu = gorulenler.includes(h.id);
              return (
                <button key={h.id} type="button" onClick={() => hikayeAc(h.id)} className="flex flex-col items-center gap-1.5 flex-shrink-0 active:scale-95 transition">
                  <span className={cn("rounded-full p-[3px]", goruldu ? "bg-border" : "bg-gradient-to-tr from-amber-400 via-fuchsia-500 to-violet-600")}>
                    <span className="block rounded-full bg-background p-[2px]">
                      <span className="h-14 w-14 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        {Icon ? <Icon className="h-6 w-6" /> : <span className="text-lg font-black">{h.harf}</span>}
                      </span>
                    </span>
                  </span>
                  <span className="text-[10px] font-semibold w-16 text-center leading-tight line-clamp-1">{h.baslik}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── Hero Carousel + Yan Kampanya Kartları (Trendyol düzeni) ── */}
        <section className="px-3 pt-3 pb-0">
          <div className="grid lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2">
              <HeroCarousel />
            </div>
            <div className="hidden lg:flex flex-col gap-3">
              <Link href="/kategoriler" className="pi-gradient flex-1 rounded-2xl p-5 text-white flex flex-col justify-center hover:opacity-95 transition-opacity">
                <span className="font-black text-base leading-tight flex items-center gap-2">
                  <Sparkles className="h-5 w-5" /> Yeni Gelen Ürünler
                </span>
                <span className="text-white/85 text-sm">Taze fırsatları ilk sen keşfet</span>
              </Link>
              <Link href="/kampanyalar" className="bg-destructive flex-1 rounded-2xl p-5 text-white flex flex-col justify-center hover:opacity-95 transition-opacity">
                <span className="font-black text-base leading-tight flex items-center gap-2">
                  <Flame className="h-5 w-5 fill-white" /> Flaş Ürünler
                </span>
                <span className="text-white/85 text-sm">Bugün fiyatı düşenler tükenmeden yakala</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── Keşif Karoları (Trendyol düzeni) ── */}
        <section className="pt-4 pb-1" aria-label="Hızlı keşif">
          <div className="grid grid-cols-5 gap-x-1 gap-y-3 px-4 pt-2 pb-2 sm:gap-x-2 lg:flex lg:flex-nowrap lg:justify-between lg:gap-2.5">
            {[
              { icon: Compass,      label: "Ürünleri Keşfet",       sub: "Tüm kategoriler", href: "/kategoriler", cls: "from-violet-500 to-purple-700 shadow-violet-500/40" },
              { icon: TrendingDown, label: "Bugün Fiyatı Düşenler", sub: "Flaş indirimler", href: "/kampanyalar", cls: "from-orange-500 to-red-600 shadow-orange-500/40" },
              { icon: Percent,      label: "İyi Fiyatlı Ürünler",   sub: "Hesaplı fırsatlar", href: "/kampanyalar", cls: "from-amber-400 to-orange-600 shadow-amber-500/40" },
              { icon: Sparkles,     label: "Yeni Gelen Ürünler",    sub: "Taze ürünler",    href: "/kategoriler", cls: "from-fuchsia-500 to-purple-600 shadow-fuchsia-500/40" },
              { icon: Flame,        label: "Çok Satanlar",          sub: "En popülerler",   href: "/kampanyalar", cls: "from-red-500 to-rose-700 shadow-red-500/40" },
              { icon: Ticket,       label: "İndirim Kuponlarım",    sub: "Sepette avantaj", href: "/kampanyalar", cls: "from-yellow-400 to-amber-600 shadow-yellow-500/40" },
              { icon: Heart,        label: "Sana Özel",             sub: "Seçilmiş ürünler", href: "/ara",         cls: "from-pink-500 to-rose-600 shadow-pink-500/40" },
              { icon: HandMetal,    label: "Pi İle Ödeme",          sub: "",                href: "/odeme",       cls: "from-[#3B0764] to-[#9333EA] shadow-purple-700/40", img: "/pi-logo.png" },
              { icon: Truck,        label: "Siparişlerim",          sub: "Kargo takibi",    href: "/profil?tab=orders", cls: "from-sky-500 to-blue-700 shadow-sky-500/40" },
              { icon: Sparkles,     label: "Umay'a Sor",            sub: "Asistanın",       href: "/profil",      cls: "from-violet-600 to-primary shadow-primary/40",          img: "/asistan-profil.jpg" },
            ].map(({ icon: Icon, label, sub, href, cls, img }) => (
              <Link key={label} href={href} className="min-w-0 group">
                <div className="flex flex-col items-center gap-1.5 w-full lg:w-[80px]">
                  <div className={`mt-1 ${img === "/asistan-profil.jpg" ? "bg-gradient-to-tr from-amber-400 via-fuchsia-500 to-violet-600 p-[3px] h-11 w-11 sm:h-14 sm:w-14 lg:h-16 lg:w-16" : `bg-gradient-to-br ${cls} h-11 w-11 sm:h-14 sm:w-14`} rounded-full text-white flex items-center justify-center active:scale-90 transition-all shadow-md ring-2 ring-white group-hover:scale-105`}>
                    {img ? (
                      <img
                        src={img}
                        alt={img === "/asistan-profil.jpg" ? "Umay" : "Pi resmi amblemi"}
                        className={img === "/asistan-profil.jpg" ? "h-full w-full rounded-full object-cover border-2 border-background" : "h-6 w-6 sm:h-8 sm:w-8 object-contain drop-shadow"}
                      />
                    ) : (
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.2} fill={label === "Sana Özel" ? "currentColor" : "none"} />
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] sm:text-[11px] font-black leading-tight text-foreground group-hover:text-primary transition-colors line-clamp-2">{label}</p>
                    {sub && <p className="text-[9px] sm:text-[10px] leading-tight font-semibold text-muted-foreground line-clamp-2">{sub}</p>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Öne Çıkan Kategoriler — karo düzeni (Trendyol düzeni) ── */}
        <section className="px-4 pt-5 pb-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-base md:text-lg tracking-tight">Öne Çıkan Kategoriler</h2>
            <Link href="/kategoriler" className="text-xs text-primary font-semibold flex items-center gap-0.5">
              Tümü <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link key={cat.name} href={`/kategori/${cat.slug}`} className="group">
                  <div className="bg-card border border-border rounded-2xl p-3 sm:p-4 flex flex-col items-center text-center gap-2 h-full transition-all hover:border-primary/40 hover:shadow-md group-hover:-translate-y-0.5">
                    <div
                      className={`${cat.color} ${cat.ring} ring-1 h-16 w-16 sm:h-20 sm:w-20 rounded-full flex items-center justify-center overflow-hidden relative flex-shrink-0 shadow-md transition-transform group-hover:scale-105`}
                    >
                      <Icon className={`h-7 w-7 ${cat.iconColor}`} />
                      <Image src={cat.img} alt={cat.name} fill sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 16vw" onError={(e) => { e.currentTarget.style.display = "none"; }} className="object-cover" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-bold leading-tight text-foreground group-hover:text-primary transition-colors">
                      {cat.name}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── Hizmet Çubuğu ── */}
        <section className="px-4 py-3">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { icon: Truck,       title: "Ücretsiz Kargo", sub: "Tüm Türkiye'ye teslimat", cls: "from-emerald-500 to-teal-600 shadow-emerald-500/30" },
              { icon: RefreshCw,   title: "Kolay İade",     sub: "14 gün koşulsuz iade",    cls: "from-amber-500 to-orange-600 shadow-amber-500/30" },
              { icon: ShieldCheck, title: "Güvenli Ödeme",  sub: "256-bit SSL koruması",   cls: "from-violet-600 to-purple-800 shadow-purple-600/30" },
              { icon: Zap,         title: "Hızlı Teslimat", sub: "Aynı gün kargoda",       cls: "from-sky-500 to-blue-600 shadow-sky-500/30" },
            ].map(({ icon: Icon, title, sub, cls }) => (
              <div key={title} className="group flex items-center gap-3 bg-card border border-border rounded-2xl px-3.5 py-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-primary/30 transition-all">
                <div className={`h-11 w-11 rounded-full bg-gradient-to-br ${cls} text-white flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black leading-tight text-foreground">{title}</p>
                  <p className="text-[11px] leading-tight text-muted-foreground">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Sonsuz Kaydırma — Tüm Ürünler ── */}
        <section className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-base md:text-lg flex items-center gap-2 tracking-tight">
              <Sparkles className="h-4 w-4 text-primary" />
              Popüler Ürünler
            </h2>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full font-medium">
              {tumUrunler.length} ürün
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {tumUrunler.slice(0, visibleCount).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Sentinel */}
          <div ref={sentinelRef} className="flex justify-center items-center py-8 min-h-[48px]">
            {loadingMore && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Yükleniyor...
              </div>
            )}
            {!loadingMore && visibleCount >= tumUrunler.length && (
              <p className="text-xs text-muted-foreground bg-muted px-4 py-2 rounded-full">
                Tüm ürünler gösterildi
              </p>
            )}
          </div>
        </section>

        {/* ── Flaş Ürünler (Trendyol düzeni: Popüler ürünlerden sonra) ── */}
        <section className="px-4 py-2">
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-destructive">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-white fill-white" />
                <span className="font-black text-white text-sm">Flaş Ürünler</span>
              </div>
              <div className="flex items-center gap-3">
                <FlashCountdown />
                <Link href="/kampanyalar" className="text-[11px] text-white/90 underline underline-offset-2 font-semibold whitespace-nowrap">
                  Tümünü Gör
                </Link>
              </div>
            </div>
            <div className="flex gap-0 overflow-x-auto scrollbar-hide divide-x divide-border">
              {FLASH_SALE_PRODUCTS.map((product) => (
                <Link key={product.id} href={`/urun/${product.id}`} className="flex-shrink-0 w-[130px] sm:w-[160px]">
                  <div className="p-3 hover:bg-muted/40 transition-colors group h-full">
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-muted mb-2">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 130px, 160px"
                        onError={(e) => { const t = e.currentTarget; if (!t.src.endsWith(".svg")) t.src = `/urunler/${product.id}.svg`; }}
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-1.5 left-1.5 bg-destructive text-destructive-foreground text-[10px] font-black px-1.5 py-0.5 rounded-md">
                        %{product.discount}
                      </div>
                    </div>
                    <p className="text-xs font-medium line-clamp-2 text-balance mb-1 leading-snug">{product.name}</p>
                    <p className="text-sm font-black text-primary">{product.price}π</p>
                    <p className="text-[10px] text-muted-foreground line-through">{product.originalPrice}π</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Günün Fırsatı ── */}
        <section className="px-4 py-2">
          <div className="rounded-2xl border border-primary/20 bg-card overflow-hidden">
            <div className="pi-gradient text-white px-4 py-3 flex items-center justify-between">
              <p className="font-black text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#FDBA42]" /> Günün Fırsatı
              </p>
              <p className="text-xs font-black tabular-nums bg-white/15 rounded-full px-2.5 py-1">Bitiş: {gunSayim}</p>
            </div>
            <Link href={`/urun/${gununFirsati.id}`} className="flex items-center gap-4 p-4">
              <Image src={gununFirsati.image} alt={gununFirsati.name} width={80} height={80} className="h-20 w-20 rounded-2xl object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm leading-snug line-clamp-2">{gununFirsati.name}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {gununFirsati.seller} · ★ {gununFirsati.rating} ({gununFirsati.reviews})
                </p>
                <p className="mt-1">
                  <span className="font-black text-primary text-lg">{gununFirsati.price}π</span>{" "}
                  <span className="text-xs text-muted-foreground line-through">{gununFirsati.originalPrice}π</span>{" "}
                  <span className="text-[10px] font-black bg-destructive text-destructive-foreground rounded-md px-1.5 py-0.5 align-middle">
                    -%{gununFirsati.discount}
                  </span>
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            </Link>

          </div>
        </section>

        {/* ── Hızlı Tekrar Sipariş ── */}
        {hizliKalemler.length > 0 && (
          <section className="px-4 py-2">
            <div className="bg-card border border-border rounded-2xl p-4">
              <p className="font-black text-sm flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-primary" /> Hızlı Tekrar Sipariş
              </p>
              <p className="text-xs text-muted-foreground mt-1">Son siparişindeki ürünleri tek dokunuşla sepete ekle.</p>
              <div className="flex gap-2 overflow-x-auto pt-3 pb-1">
                {hizliKalemler.map((i, idx) => (
                  <div key={idx} className="flex-shrink-0 w-[150px] border border-border rounded-2xl p-3">
                    {i.image ? (
                      <Image src={i.image} alt={i.name} width={150} height={84} className="w-full h-[84px] object-cover rounded-xl mb-2" />
                    ) : (
                      <div className="w-full h-[84px] rounded-xl bg-primary/10 flex items-center justify-center mb-2">
                        <Package className="h-6 w-6 text-primary" />
                      </div>
                    )}
                    <p className="text-xs font-bold line-clamp-2 leading-snug">{i.name}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-black text-primary">{i.price}π</span>
                      <Button size="sm" className="h-7 text-[11px] font-bold" onClick={() => hizliEkle(i)}>
                        + Ekle
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── İndirim Kuponları Bandı ── */}
        <section className="px-4 py-2">
          <div className="rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center gap-4 shadow-lg shadow-orange-900/10" style={{ background: "linear-gradient(135deg, #9a3412, #ea580c)" }}>
            <div className="h-12 w-12 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0">
              <Percent className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h2 className="font-black text-base">İndirim Kuponlarım</h2>
              <p className="text-white/85 text-sm leading-snug">Sepette ekstra indirim için kuponları keşfet, kaçırdığın fırsatı yakala.</p>
            </div>
            <Link href="/kampanyalar" className="bg-white text-orange-700 font-bold text-sm px-5 py-3 rounded-xl hover:bg-orange-50 active:scale-95 transition text-center flex-shrink-0">
              Kuponları Gör
            </Link>
          </div>
        </section>

        {/* ── Öne Çıkan Satıcılar ── */}
        <section className="px-4 py-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-base md:text-lg flex items-center gap-2 tracking-tight">
              <Store className="h-4 w-4 text-primary" />
              Güvenilir Satıcılar
            </h2>
            <Link href="/saticilar" className="text-xs text-primary font-semibold flex items-center gap-0.5">
              Tümü <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SELLERS.map((seller) => (
              <Link key={seller.id} href={`/satici/${seller.id}`}>
                <Card className="hover:shadow-md transition-all border-border hover:border-primary/30 group">
                  <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                    <div className={`h-12 w-12 rounded-2xl ${seller.color} flex items-center justify-center text-white font-black text-lg shadow-sm`}>
                      {seller.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-1 justify-center">
                        <p className="font-bold text-sm group-hover:text-primary transition-colors">{seller.name}</p>
                        {seller.verified && <BadgeCheck className="h-3.5 w-3.5 text-primary flex-shrink-0" />}
                      </div>
                      <div className="flex items-center gap-1 justify-center mt-0.5">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-semibold">{seller.rating}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{seller.products.toLocaleString("tr-TR")} ürün</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Satıcı Ol CTA ── */}
        <section className="px-4 py-4">
          <div
            className="relative overflow-hidden rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
            style={{ background: "linear-gradient(135deg, hsl(var(--primary)), #ea580c)" }}
          >
            {/* Dekoratif daire */}
            <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full bg-white/10" />
            <div className="absolute -bottom-10 -left-6 w-28 h-28 rounded-full bg-white/5" />

            <div className="relative">
              <p className="text-sm font-medium text-white/80 mb-1">Ucuzcubakkal'da Satıcı Ol</p>
              <h3 className="text-xl md:text-2xl font-black text-white text-balance leading-tight">
                Milyonlarca alıcıya ulaş
              </h3>
              <p className="text-sm text-white/75 mt-1 max-w-sm">
                Ürünlerini listele, güvenle tahsil et. İlk 3 ay komisyonsuz!
              </p>
            </div>
            <Link href="/basvuru" className="relative flex-shrink-0">
              <Button size="lg" className="bg-white text-foreground hover:bg-white/90 font-black rounded-xl px-6 gap-1.5">
                Hemen Başla <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* ── Bülten ── */}
        <section className="px-4 py-2">
          <div className="bg-card border border-border rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-base mb-0.5">Kampanyalardan ilk sen haberdar ol</h3>
              <p className="text-sm text-muted-foreground">Kişiselleştirilmiş teklifler ve flash indirim bildirimleri</p>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <Input type="email" placeholder="E-posta adresiniz" className="md:w-64 h-10 rounded-xl" />
              <Button className="h-10 px-5 flex-shrink-0 rounded-xl font-bold">Abone Ol</Button>
            </div>
          </div>
        </section>

        {/* ── Son Görüntülenenler ── */}
        <div className="px-4 pb-2">
          <RecentlyViewed />
        </div>

        {/* Fiyatını Sen Söyle bannerı */}
        <section className="px-4 pt-6">
          <Link href="/fiyatini-soyle" className="pi-gradient text-white rounded-2xl px-5 py-5 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-black text-lg leading-tight">Fiyatını Sen Söyle</p>
              <p className="text-sm text-white/85 leading-snug mt-1">Bütçeni belirle, satıcılar senin için yarışsın. En ucuz teklifi kabul et!</p>
            </div>
            <span className="bg-white text-primary text-sm font-black px-4 py-2.5 rounded-full flex-shrink-0">Teklif Ver</span>
          </Link>
        </section>

        {/* ── Keşif / SEO Metni (Trendyol düzeni) ── */}
        <section className="px-4 py-6">
          <div className="max-w-3xl">
            <h2 className="font-black text-base mb-2">Türkiye&apos;nin Online Alışveriş Sitesi Ucuzcubakkal</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              Ucuzcubakkal; elektronikten modaya, ev yaşamından süpermarkete binlerce ürünü tek platformda sunar.
              Kadın, erkek, anne ve çocuk, ev ve mobilya, kozmetik, ayakkabı ve çanta, elektronik, spor ve outdoor
              kategorilerinde güvenilir satıcılardan alışveriş yapabilirsiniz. Ödemelerin tamamı Pi (π) ile yapılır;
              paran, teslim onayına kadar Güvenli Emanet'te güvende bekler.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Popüler kategoriler:{" "}
              {CATEGORIES.slice(0, 8).map((cat, i) => (
                <span key={cat.name}>
                  <Link href={`/kategori/${cat.slug}`} className="text-primary font-semibold hover:underline">
                    {cat.name}
                  </Link>
                  {i < 7 ? ", " : ""}
                </span>
              ))}
              {" "}ve daha fazlası Ucuzcubakkal&apos;da sizi bekliyor.
            </p>
          </div>
        </section>
      </main>

      {/* ── Hikâye tam ekran kartı ── */}
      {acikHikaye && (
        <div className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-4" onClick={() => setAcikHikaye(null)}>
          <div
            className="relative w-full max-w-sm bg-card rounded-[1.5rem] max-h-[88vh] overflow-y-auto animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-fuchsia-500 to-violet-600 z-10" />
            <button
              type="button"
              onClick={() => setAcikHikaye(null)}
              aria-label="Hikâyeyi kapat"
              className="absolute top-3 right-3 z-20 h-8 w-8 rounded-full bg-black/55 text-white flex items-center justify-center active:scale-95 transition"
            >
              <X className="h-4 w-4" />
            </button>
            {hikayeIcerik(acikHikaye)}
          </div>
        </div>
      )}

      {/* Quick view modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          open={!!quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
}
