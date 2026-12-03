// Verified backup of the SQLite DB (VACUUM INTO + integrity_check + row-count comparison). Never overwrites an existing backup.
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const src = path.resolve(process.env.ICAFE_DB_PATH || "./data/icafe.db");
const dir = path.resolve(process.env.ICAFE_BACKUP_DIR || "./backups");
const label = process.argv[2] ? "-" + process.argv[2].replace(/[^a-z0-9_-]/gi, "") : "";
fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, `icafe-${new Date().toISOString().replace(/[:.]/g, "-")}${label}.db`);
if (fs.existsSync(out)) throw new Error("backup exists: " + out);

const a = new DatabaseSync(src, { readOnly: true });
a.exec(`VACUUM INTO '${out.replace(/'/g, "''")}'`);
const b = new DatabaseSync(out, { readOnly: true });
const ok = b.prepare("PRAGMA integrity_check").get().integrity_check;
if (ok !== "ok") throw new Error("integrity_check failed: " + ok);
const tables = a.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((r) => r.name);
for (const t of tables) {
  const x = a.prepare(`SELECT COUNT(*) c FROM "${t}"`).get().c, y = b.prepare(`SELECT COUNT(*) c FROM "${t}"`).get().c;
  if (x !== y) throw new Error(`row count mismatch in ${t}: ${x} vs ${y}`);
}
console.log(`OK ${out} (${tables.length} tables verified)`);
