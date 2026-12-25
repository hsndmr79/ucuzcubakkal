"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Heart,
  Star,
  SlidersHorizontal,
  Smartphone,
  Shirt,
  Home,
  Dumbbell,
  BookOpen,
  Baby,
  Gem,
  UtensilsCrossed,
  Package,
  Truck,
  X,
  ChevronRight,
  Car,
} from "lucide-react";
import { Header } from "@/components/header";
import { generateCategorySchema, generateBreadcrumbSchema } from "@/lib/seo";
import { useCart } from "@/lib/cart-context";
import { useFavoriler } from "@/lib/favoriler";
import { CATEGORY_MAP, SEED_PRODUCTS, TAG_LABELS } from "./data";

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();

  const slug = (params?.slug as string) || "tumu";
  const category = CATEGORY_MAP[slug] ?? CATEGORY_MAP["tumu"];

  const [sortBy, setSortBy] = useState("popular");
  // Ana sayfa ve alt menü sıralamayı bağlantıda (?sort=) gönderir
  useEffect(() => {
    const istenen = new URLSearchParams(window.location.search).get("sort");
    if (istenen) setSortBy(istenen);
  }, []);
  const [priceRange, setPriceRange] = useState([0, 1200]);
  const [onlyFreeShip, setOnlyFreeShip] = useState(false);
  const [onlyDiscount, setOnlyDiscount] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const { favoriMi, degistir } = useFavoriler();
  const [activeSubcat, setActiveSubcat] = useState<string | null>(null);

  const activeFilterCount =
    (priceRange[0] > 0 || priceRange[1] < 1200 ? 1 : 0) +
    (onlyFreeShip ? 1 : 0) +
    (onlyDiscount ? 1 : 0) +
    (activeSubcat ? 1 : 0);

  const clearFilters = () => {
    setPriceRange([0, 1200]);
    setOnlyFreeShip(false);
    setOnlyDiscount(false);
    setActiveSubcat(null);
  };

  const filtered = useMemo(() => {
    let result = SEED_PRODUCTS.filter((p) => {
      const matchPrice   = p.price >= priceRange[0] && p.price <= priceRange[1];
      const matchShip    = !onlyFreeShip || p.freeShip;
      const matchDisc    = !onlyDiscount || p.discount > 0;
      return matchPrice && matchShip && matchDisc;
    });

    switch (sortBy) {
      case "newest":     return result.sort((a, b) => (a.tag === "yeni" ? -1 : 1));
      case "price-low":  return result.sort((a, b) => a.price - b.price);
      case "price-high": return result.sort((a, b) => b.price - a.price);
      case "rating":     return result.sort((a, b) => b.rating - a.rating);
      case "discount":   return result.sort((a, b) => b.discount - a.discount);
      default:           return result.sort((a, b) => b.reviews - a.reviews);
    }
  }, [priceRange, onlyFreeShip, onlyDiscount, sortBy]);

  const toggleFav = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const urun = SEED_PRODUCTS.find((p) => p.id === id);
    if (urun) degistir({ id: urun.id, name: urun.name, artisan: urun.seller, price: urun.price, image: urun.image, rating: urun.rating, reviews: urun.reviews });
  };

  const IconComponent = category.icon;

  return (
    <div className="min-h-screen bg-background">
      {/* Schema.org JSON-LD — CollectionPage + BreadcrumbList */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateCategorySchema({
              name: category.name,
              description: category.description,
              slug,
              productCount: category.count,
            })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbSchema([
              { name: "Ana Sayfa", href: "/" },
              { name: category.name, href: `/kategori/${slug}` },
            ])
          ),
        }}
      />

      <Header showBack title={category.name} />

      {/* Category Hero */}
      <div className={`bg-gradient-to-r ${category.gradient} text-white`}>
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2.5 rounded-xl">
              <IconComponent className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{category.name}</h1>
              <p className="text-sm opacity-80">{category.count.toLocaleString("tr-TR")}+ ürün · {category.description}</p>
            </div>
          </div>

          {/* Subcategory chips */}
          {category.subcategories.length > 0 && (
            <div className="flex gap-2 mt-4 overflow-x-auto scrollbar-hide pb-1">
              {category.subcategories.map((sub) => (
                <button
                  key={sub}
                  onClick={() => setActiveSubcat(activeSubcat === sub ? null : sub)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    activeSubcat === sub
                      ? "bg-white text-foreground border-white"
                      : "bg-white/10 text-white border-white/30 hover:bg-white/20"
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-2">
          <nav className="flex items-center gap-1 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary">Ana Sayfa</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/kategori/tumu" className="hover:text-primary">Kategoriler</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-foreground">{category.name}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4">
        <div className="flex gap-4">

          {/* Sidebar filters — desktop */}
          <aside className={`${showFilters ? "block" : "hidden"} md:block w-52 flex-shrink-0`}>
            <div className="sticky top-24 bg-card border border-border rounded-xl p-4 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">Filtreler</h3>
                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="text-xs text-primary font-medium">
                    Temizle ({activeFilterCount})
                  </button>
                )}
              </div>

              {/* Price range */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Fiyat Aralığı (π)</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                  <span>{priceRange[0]}π</span>
                  <span>{priceRange[1]}π</span>
                </div>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  min={0}
                  max={1200}
                  step={10}
                />
                <div className="flex gap-2 mt-3">
                  {[[0,100],[100,300],[300,1200]].map(([min, max]) => (
                    <button
                      key={`${min}-${max}`}
                      onClick={() => setPriceRange([min, max])}
                      className={`flex-1 text-[11px] py-1 border rounded text-center transition-all ${
                        priceRange[0] === min && priceRange[1] === max
                          ? "border-primary bg-accent text-primary font-semibold"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      {min === 0 ? `0–${max}π` : `${min}π+`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-border" />

              {/* Quick options */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Seçenekler</p>
                <div className="space-y-2.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={onlyFreeShip} onCheckedChange={(c) => setOnlyFreeShip(!!c)} />
                    <span className="text-sm flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-primary" />
                      Ücretsiz Kargo
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={onlyDiscount} onCheckedChange={(c) => setOnlyDiscount(!!c)} />
                    <span className="text-sm">Sadece İndirimli</span>
                  </label>
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="md:hidden relative"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <SlidersHorizontal className="h-4 w-4 mr-1.5" />
                  Filtreler
                  {activeFilterCount > 0 && (
                    <Badge className="ml-1.5 h-4 w-4 p-0 text-[10px] flex items-center justify-center bg-primary">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{filtered.length}</span> ürün
                </p>
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-44 h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">En Popüler</SelectItem>
                  <SelectItem value="newest">En Yeni</SelectItem>
                  <SelectItem value="rating">En Yüksek Puan</SelectItem>
                  <SelectItem value="discount">En Çok İndirimli</SelectItem>
                  <SelectItem value="price-low">Fiyat: Düşükten Yükseğe</SelectItem>
                  <SelectItem value="price-high">Fiyat: Yüksekten Düşüğe</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Active filter chips */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {onlyFreeShip && (
                  <button onClick={() => setOnlyFreeShip(false)} className="flex items-center gap-1 bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full font-medium">
                    <X className="h-3 w-3" /> Ücretsiz Kargo
                  </button>
                )}
                {onlyDiscount && (
                  <button onClick={() => setOnlyDiscount(false)} className="flex items-center gap-1 bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full font-medium">
                    <X className="h-3 w-3" /> Sadece İndirimli
                  </button>
                )}
                {activeSubcat && (
                  <button onClick={() => setActiveSubcat(null)} className="flex items-center gap-1 bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full font-medium">
                    <X className="h-3 w-3" /> {activeSubcat}
                  </button>
                )}
              </div>
            )}

            {/* Products grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-16">
                <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Ürün bulunamadı</h3>
                <p className="text-muted-foreground text-sm mb-4">Filtrelerinizi değiştirmeyi deneyin</p>
                <Button onClick={clearFilters} variant="outline">Filtreleri Temizle</Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filtered.map((product) => {
                  const tagInfo = TAG_LABELS[product.tag];
                  return (
                    <Link key={product.id} href={`/urun/${product.id}`}>
                      <Card className="overflow-hidden hover:shadow-lg transition-all cursor-pointer border-border group hover:-translate-y-0.5 h-full flex flex-col">
                        <div className="relative aspect-square overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={product.image}
                            onError={(e) => { const t = e.currentTarget; if (!t.src.endsWith(".svg")) t.src = `/urunler/${product.id}.svg`; }}
                            alt={product.name}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                          />
                          {tagInfo && (
                            <Badge className={`absolute top-2 left-2 text-[10px] px-1.5 py-0.5 font-bold ${tagInfo.cls}`}>
                              {tagInfo.label}
                            </Badge>
                          )}
                          {product.freeShip && (
                            <div className="absolute bottom-2 left-2 bg-card/90 text-[10px] font-semibold text-foreground px-1.5 py-0.5 rounded flex items-center gap-1">
                              <Truck className="h-3 w-3 text-primary" /> Ücretsiz
                            </div>
                          )}
                          <button
                            className="absolute top-2 right-2 bg-card/90 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => toggleFav(product.id, e)}
                            aria-label="Favorilere ekle"
                          >
                            <Heart className={`h-3.5 w-3.5 ${favoriMi(product.id) ? "fill-destructive text-destructive" : "text-foreground"}`} />
                          </button>
                        </div>
                        <CardContent className="p-3 flex flex-col gap-1 flex-1">
                          <p className="text-[11px] text-muted-foreground truncate">{product.seller}</p>
                          <h2 className="text-sm font-medium line-clamp-2 leading-snug text-balance flex-1">{product.name}</h2>
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-primary text-primary flex-shrink-0" />
                            <span className="text-xs font-semibold">{product.rating}</span>
                            <span className="text-[11px] text-muted-foreground">({product.reviews.toLocaleString("tr-TR")})</span>
                          </div>
                          <div className="flex items-end justify-between gap-1 mt-auto pt-1">
                            <div>
                              <span className="text-sm font-bold text-primary">{product.price}π</span>
                              {product.discount > 0 && (
                                <span className="text-[11px] text-muted-foreground line-through ml-1.5">{product.originalPrice}π</span>
                              )}
                            </div>
                            <Button
                              size="sm"
                              className="h-7 text-xs px-2.5 flex-shrink-0"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                addItem({ productId: Number(product.id), name: product.name, artisan: product.seller, price: product.price, quantity: 1, image: product.image });
                              }}
                            >
                              Ekle
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

