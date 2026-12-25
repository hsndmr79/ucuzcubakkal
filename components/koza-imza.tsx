/** Telif satırı: Koza Ajans simgesi ve sitesine bağlantı.
 *  Kendi sitemiz olduğu için nofollow yok; noreferrer da yok ki ziyaretin buradan geldiği görülsün. */
export function KozaImza() {
  return (
    <a
      href="https://kozaajans.com/"
      target="_blank"
      rel="noopener"
      className="inline-flex min-h-11 items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
    >
      {/* Simgenin sol kanadı krem renkli; açık temada da görünsün diye lacivert zemin üstünde durur */}
      <span className="inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-[#1E2A44]">
        <img src="/koza-ajans-simge.svg" alt="" width={20} height={20} />
      </span>
      <span>
        © Copyright 2026 <strong className="font-semibold">Koza Ajans</strong> Tüm Hakları Saklıdır.
      </span>
    </a>
  );
}
