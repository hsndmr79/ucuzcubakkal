// Veritabanını kurar ve başlangıç verisini yükler: npm run db:kur
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { SCHEMA_SQL, seedDb } from "../lib/db-sql.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "data");
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

const db = new DatabaseSync(join(dir, "ucuzcubakkal.db"));
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");
for (const sql of SCHEMA_SQL) db.exec(sql);
seedDb(db);

for (const t of ["users", "products", "orders", "order_items", "reviews", "favorites"]) {
  const row = db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get();
  console.log(t, row.n);
}
console.log("Veritabanı hazır: data/ucuzcubakkal.db");
db.close();
