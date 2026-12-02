// Static guard for the dashboard rulebook (docs/plan/DASHBOARD-PLAN.md §1.6). Run: node scripts/check-rules.mjs [--update-baseline]
// A "ratchet": violations that already existed are listed in scripts/check-rules.baseline.json and may only go DOWN.
// Anything new fails. Fix a violation, then run with --update-baseline to lock the lower number in.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const walk = (d, out = []) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (["node_modules", ".next", "data", "backups", ".git"].includes(f.name)) continue;
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p, out); else if (/\.(tsx?|mjs|css)$/.test(f.name)) out.push(p);
  }
  return out;
};
const files = walk(path.join(root, "src")).map((p) => path.relative(root, p));
const adminFile = (f) => f.includes("(admin)") || f.startsWith("src/components/admin");
const WRITE_OK = /^src\/lib\/(crud|sync|content|db|auth|customer|migrations|audit|errors|users|roles|media|forms|ui-admin|site-extras)\.ts$/;

const rules = [
  { id: "raw-img-in-admin", why: "images in the dashboard go through one MediaImage component", scope: (f) => adminFile(f) && !f.endsWith("MediaImage.tsx"), re: /<img[\s>]/g },
  { id: "hex-colour-in-admin-tsx", why: "colours come from admin.css tokens, not inline hex", scope: (f) => adminFile(f) && f.endsWith(".tsx"), re: /#[0-9a-fA-F]{6}\b/g },
  { id: "empty-catch", why: "nothing fails silently (log or handle)", scope: () => true, re: /catch\s*(\([^)]*\))?\s*\{\s*\}/g },
  { id: "hour12-false", why: "times are 12-hour, via the one date helper", scope: () => true, re: /hour12\s*:\s*false/g },
  { id: "example-wording", why: "no 'example/demo/lorem' wording in hints", scope: (f) => f === "src/lib/entities.ts", re: /مثال|demo|lorem|dummy/gi },
  { id: "destructive-sql", why: "no DROP / hard DELETE outside an approved migration", scope: (f) => /\.tsx?$/.test(f) && !f.endsWith("migrations.ts"), re: /\b(DROP\s+TABLE|DROP\s+COLUMN|TRUNCATE|DELETE\s+FROM)\b/gi },
  { id: "write-outside-data-layer", why: "writes go through crud.ts / the named data modules", scope: (f) => !WRITE_OK.test(f) && f.startsWith("src/"), re: /\.prepare\(\s*[`"']\s*(INSERT|UPDATE|DELETE)\b/gi },
  { id: "physical-margins", why: "RTL-safe logical spacing only (ms-/me-/ps-/pe-)", scope: (f) => adminFile(f) && f.endsWith(".tsx"), re: /className="[^"]*\b(ml|mr|pl|pr)-\d/g },
  { id: "setData-object", why: "no setData({ … }) form state replacement", scope: () => true, re: /setData\(\s*\{/g },
];

const count = {};
for (const f of files) {
  const raw = fs.readFileSync(f, "utf8");
  const approved = raw.split("\n").filter((l) => !l.includes("@destructive-approved")).join("\n");
  for (const r of rules) {
    const text = r.id === "destructive-sql" ? approved : raw;
    if (!r.scope(f)) continue;
    const n = (text.match(r.re) ?? []).length;
    if (n) (count[r.id] ??= {})[f] = n;
  }
}
const basePath = path.join(root, "scripts/check-rules.baseline.json");
if (process.argv.includes("--update-baseline")) { fs.writeFileSync(basePath, JSON.stringify(count, null, 2) + "\n"); console.log("baseline updated"); process.exit(0); }
const base = fs.existsSync(basePath) ? JSON.parse(fs.readFileSync(basePath, "utf8")) : {};
let bad = 0, better = 0;
for (const r of rules) {
  const now = count[r.id] ?? {}, was = base[r.id] ?? {};
  for (const [f, n] of Object.entries(now)) if (n > (was[f] ?? 0)) { bad++; console.error(`✗ ${r.id}: ${f} has ${n} (allowed ${was[f] ?? 0}) — ${r.why}`); }
  for (const [f, n] of Object.entries(was)) if ((now[f] ?? 0) < n) better++;
}
const total = Object.values(count).reduce((a, m) => a + Object.values(m).reduce((x, y) => x + y, 0), 0);
console.log(bad ? `FAILED: ${bad} new violation(s)` : `OK — no new violations (${total} legacy violation(s) still on the baseline${better ? `, ${better} improved: run --update-baseline` : ""})`);
process.exit(bad ? 1 : 0);
