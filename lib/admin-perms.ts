// Yönetici rolleri ve izin şablonları (sunucu + istemci ortak tanımı).

export const PERM_KEYS = [
  { k: "siparis_yonetimi", label: "Sipariş Yönetimi" },
  { k: "urun_denetimi", label: "Ürün Denetim Kuyruğu" },
  { k: "iade_yonetimi", label: "İade & Şikayet" },
  { k: "basvuru_onay", label: "Satıcı Başvuruları" },
  { k: "duyuru_gonderme", label: "Duyuru Gönderme" },
  { k: "uye_goruntuleme", label: "Üyeleri Görüntüleme" },
  { k: "finans", label: "Finans & Raporlar" },
  { k: "ayarlar", label: "Platform Ayarları" },
  { k: "yonetici_atama", label: "Yönetici Atama" },
] as const;

export type PermKey = (typeof PERM_KEYS)[number]["k"];
export type PermMap = Record<string, boolean>;

export function tumPermler(): PermMap {
  const m: PermMap = {};
  for (const p of PERM_KEYS) m[p.k] = true;
  return m;
}

export function bosPermler(): PermMap {
  const m: PermMap = {};
  for (const p of PERM_KEYS) m[p.k] = false;
  return m;
}

export const ROL_SABLONLARI: Record<string, { label: string; dbRol: string; perms: PermMap }> = {
  super: { label: "Süper Admin", dbRol: "admin", perms: tumPermler() },
  yonetici: {
    label: "Yönetici",
    dbRol: "yonetici",
    perms: {
      siparis_yonetimi: true,
      urun_denetimi: true,
      iade_yonetimi: true,
      basvuru_onay: true,
      duyuru_gonderme: true,
      uye_goruntuleme: true,
      finans: true,
      ayarlar: false,
      yonetici_atama: false,
    },
  },
  moderator: {
    label: "Moderatör",
    dbRol: "moderator",
    perms: {
      siparis_yonetimi: false,
      urun_denetimi: true,
      iade_yonetimi: true,
      basvuru_onay: true,
      duyuru_gonderme: false,
      uye_goruntuleme: false,
      finans: false,
      ayarlar: false,
      yonetici_atama: false,
    },
  },
  destek: {
    label: "Destek",
    dbRol: "destek",
    perms: {
      siparis_yonetimi: false,
      urun_denetimi: false,
      iade_yonetimi: true,
      basvuru_onay: false,
      duyuru_gonderme: false,
      uye_goruntuleme: true,
      finans: false,
      ayarlar: false,
      yonetici_atama: false,
    },
  },
};

export const ADMIN_ROLLERI = ["admin", "yonetici", "moderator", "destek"];

// Rolün varsayılan izinleri (kayıtlı özel izin yoksa)
export function varsayilanPermler(rol: string): PermMap {
  if (rol === "admin") return tumPermler();
  const sablon = Object.values(ROL_SABLONLARI).find((t) => t.dbRol === rol);
  return sablon ? { ...sablon.perms } : bosPermler();
}
