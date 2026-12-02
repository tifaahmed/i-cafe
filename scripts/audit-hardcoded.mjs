// Lists Arabic text still written inside the public site's code (goal: zero outside lib/content-defaults.ts and lib/ui-text.ts).
// Run: node scripts/audit-hardcoded.mjs [--json]
import fs from "node:fs";
import path from "node:path";
const roots = ["src/app/(site)", "src/components"].filter((r) => fs.existsSync(r));
const skip = (f) => f.includes("/admin/") || f.endsWith("content-defaults.ts") || f.endsWith("ui-text.ts");
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p, o) : /\.tsx?$/.test(e.name) && o.push(p); } return o; };
const out = [];
for (const r of roots) for (const f of walk(r)) {
  if (skip(f)) continue;
  fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, "");
    if (/٠-٩|٠١٢٣٤٥٦٧٨٩/.test(code)) return;
    const m = code.match(/[؀-ۿ][؀-ۿ\s\d.,،؟!:()«»\-–—]*/g);
    if (m) out.push({ file: f, line: i + 1, text: m.map((x) => x.trim()).filter((x) => x.length > 1).join(" | ") });
  });
}
if (process.argv.includes("--json")) console.log(JSON.stringify(out, null, 1));
else { const by = {}; for (const o of out) by[o.file] = (by[o.file] ?? 0) + 1; console.table(by); console.log(`${out.length} hard-coded Arabic line(s) in ${Object.keys(by).length} file(s)`); }
