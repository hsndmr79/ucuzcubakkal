/** Sepet, ödeme ekranı ve sunucu aynı kargo kuralını buradan okur. */
export const KARGO_BEDAVA_SINIRI = 200;
export const KARGO_UCRETI = 15;

export function kargoUcreti(araToplam: number): number {
  return araToplam > KARGO_BEDAVA_SINIRI ? 0 : KARGO_UCRETI;
}
