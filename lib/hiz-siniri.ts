// Bellek içi basit hız sınırı (demo sunucu ölçeği; üretimde Redis/edge gerekir).

const g = globalThis as any;
if (!g.__ucuzcuHizSiniri) g.__ucuzcuHizSiniri = new Map<string, number[]>();

export function sinirAsildi(anahtar: string, limit: number, pencereMs: number): boolean {
  const simdi = Date.now();
  const harita = g.__ucuzcuHizSiniri as Map<string, number[]>;
  const arr = (harita.get(anahtar) || []).filter((t) => simdi - t < pencereMs);
  arr.push(simdi);
  harita.set(anahtar, arr);
  return arr.length > limit;
}

export function istemciIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "yerel";
}
