// Veritabanını kurar ve başlangıç verisini yükler: npm run db:kur
// DATABASE_URL, .env.local dosyasından okunur (yoksa ortam değişkeninden).
import { neon } from "@neondatabase/serverless";
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { SCHEMA_SQL, seedDb } from "../lib/db-sql.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

let url = process.env.DATABASE_URL;
const envYolu = join(root, ".env.local");
if (!url && existsSync(envYolu)) {
  const satir = readFileSync(envYolu, "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith("DATABASE_URL="));
  if (satir) url = satir.slice("DATABASE_URL=".length).trim();
}
if (!url) {
  console.error("DATABASE_URL bulunamadı (.env.local dosyasına ekleyin)");
  process.exit(1);
}

const sql = neon(url);
const tek = async (text, params = []) => (await sql.query(text, params))[0] ?? null;
const calistir = async (text, params = []) => {
  await sql.query(text, params);
};

for (const s of SCHEMA_SQL) await sql.query(s, []);
await seedDb({ tek, calistir });

for (const t of ["users", "products", "orders", "order_items", "reviews", "favorites"]) {
  const row = await tek(`SELECT COUNT(*) AS n FROM ${t}`);
  console.log(t, Number(row.n));
}
console.log("Veritabanı hazır (Postgres/Neon):", url.split("@")[1]?.split("/")[0] || "");
