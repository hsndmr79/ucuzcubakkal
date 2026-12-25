/** Formdaki mesajı yönetici panelindeki "Görüş & Öneriler" bölümüne iletir. */
export async function mesajGonder(m: {
  from: "musteri" | "satici" | "iletisim";
  userName: string;
  email?: string;
  subject: string;
  message: string;
  category?: "oneri" | "sikayet" | "tesekkur" | "diger";
}): Promise<string | null> {
  try {
    const r = await fetch("/api/forum-gorusu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(m),
    });
    const j = await r.json().catch(() => null);
    return r.ok && j?.success ? j.id : null;
  } catch {
    return null;
  }
}
