// Yasaklı içerik filtresi: başlık/açıklamada telefon, dış bağlantı ve
// platform dışı iletişim kalıplarını yakalar (denetim bayrağı üretir).

const SUPHELI_KELIMELER = [
  "whatsapp",
  "telegram",
  "instagramdan",
  "instagram'dan",
  "dm'den",
  "dmden",
  "havale ile",
  "eft ile",
  "western union",
  "bitcoin ile",
  "dışarıdan",
  "disaridan",
  "sitemizden",
  "kendi sitemiz",
];

function normalizeTr(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .replace(/[’']/g, "")
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");
}

export function yasakliIcerikKontrolu(metin: string): string[] {
  if (!metin) return [];
  const nedenler: string[] = [];
  // Telefon: rakam dizisini ayıklayıp uzunluğa/esnek biçime bak (0532 111 2233 gibi)
  const adaylar = metin.match(/\+?[\d][\d\s-]{7,}\d/g) || [];
  const telefonVar = adaylar.some((a) => {
    const d = a.replace(/\D/g, "");
    return d.length >= 10 && (d.startsWith("05") || d.startsWith("905") || d.startsWith("90"));
  });
  if (telefonVar) nedenler.push("Telefon içeriyor");
  // Dış bağlantı: URL veya alan adı kalıbı
  if (/https?:\/\/|www\.|[\w-]+\.(com|net|org|io|xyz|info|shop)\b/i.test(metin)) {
    nedenler.push("Dış bağlantı içeriyor");
  }
  const norm = normalizeTr(metin);
  const kelimeVarmi = SUPHELI_KELIMELER.some((k) => norm.includes(normalizeTr(k)));
  if (kelimeVarmi) nedenler.push("Şüpheli ifade içeriyor");
  return nedenler;
}
