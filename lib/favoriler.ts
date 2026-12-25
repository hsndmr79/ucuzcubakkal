"use client";

import { useEffect, useState } from "react";

export type Favori = {
  id: string; name: string; artisan: string; price: number; image: string; rating: number; reviews: number;
};

const ANAHTAR = "ucuzcubakkal_favoriler";
const OLAY = "ucuzcubakkal-favoriler";

function oku(): Favori[] {
  try {
    const kayit = JSON.parse(localStorage.getItem(ANAHTAR) || "[]");
    return Array.isArray(kayit) ? kayit : [];
  } catch {
    return [];
  }
}

/** Favoriler bu cihazda saklanır ve bütün sayfalarda ortaktır. */
export function useFavoriler() {
  const [favoriler, setFavoriler] = useState<Favori[]>([]);

  useEffect(() => {
    const yenile = () => setFavoriler(oku());
    yenile();
    window.addEventListener(OLAY, yenile);
    window.addEventListener("storage", yenile);
    return () => {
      window.removeEventListener(OLAY, yenile);
      window.removeEventListener("storage", yenile);
    };
  }, []);

  const degistir = (urun: Favori) => {
    const eski = oku();
    const yeni = eski.some((f) => f.id === urun.id) ? eski.filter((f) => f.id !== urun.id) : [...eski, urun];
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(yeni));
    } catch {
      return; // depolama kapalıysa favori tutulamaz
    }
    window.dispatchEvent(new Event(OLAY));
  };

  return { favoriler, favoriMi: (id: string) => favoriler.some((f) => f.id === id), degistir };
}
