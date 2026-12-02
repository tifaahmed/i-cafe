// One-off: copies the content pages of the published Shopify site into src/data/seed-pages.json
// (+ their images into public/images/pages). Run: node scripts/import-pages.mjs  (polite: 1.5s between requests)
import fs from "node:fs";
import path from "node:path";
const ORIGIN = "https://icafe.fun";
const CDN = "https://cdn.shopify.com/s/files/1/0771/8178/0062/files";
const pages = [
  ["about", "/pages/about"], ["contact", "/pages/contact"], ["faq", "/pages/faq"], ["coffee-guide", "/pages/coffee-guide"],
  ["coffee-library", "/pages/coffee-library"], ["choose-turkish-coffee", "/pages/choose-turkish-coffee"], ["coffee-prices", "/pages/coffee-prices"],
  ["shipping-policy", "/pages/shipping-policy"], ["refund-policy", "/pages/refund-policy"], ["terms-of-service", "/pages/terms-of-service"],
  ["privacy-policy", "/policies/privacy-policy"],
  ["buy-coffee-online-egypt", "/pages/buy-coffee-online-egypt"], ["coffee-for-your-brewer", "/pages/coffee-for-your-brewer"], ["compare-coffee-value", "/pages/compare-coffee-value"], ["compare-turkish-coffee-brands", "/pages/compare-turkish-coffee-brands"], ["icafe-coffee-blends", "/pages/icafe-coffee-blends"], ["plain-vs-cardamom-coffee", "/pages/plain-vs-cardamom-coffee"], ["store-ground-coffee", "/pages/store-ground-coffee"], ["turkish-coffee-roast-guide", "/pages/turkish-coffee-roast-guide"],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = [];
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
for (const [slug, p] of pages) {
  await sleep(1500);
  const res = await fetch(ORIGIN + p);
  if (!res.ok) { console.log("SKIP", slug, res.status); continue; }
  const html = await res.text();
  const title = decode((html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? slug).replace(/\s*[|–-]\s*iCafe.*$/i, "").trim());
  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? "");
  let body = html.match(/<main[^>]*id="MainContent"[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
  body = body.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<form[\s\S]*?<\/form>/gi, "").replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<div id="shopify-section[^>]*>/gi, "<div>");
  // images: download the original once, point at /images/pages/<name>
  const names = new Set();
  body = body.replace(/<img\b[^>]*>/gi, (tag) => {
    const m = tag.match(/src="(?:https?:)?\/\/[^"]*\/files\/([^"?]+)/i);
    if (!m) return tag;
    names.add(m[1]);
    return tag.replace(/\ssrcset="[^"]*"/i, "").replace(/\ssizes="[^"]*"/i, "").replace(/src="[^"]*"/i, `src="/images/pages/${m[1]}"`);
  });
  for (const n of names) {
    const f = path.join("public/images/pages", n);
    if (fs.existsSync(f)) continue;
    await sleep(500);
    const r = await fetch(`${CDN}/${n}`);
    if (r.ok) fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); else console.log("img fail", n, r.status);
  }
  body = body.replace(/\s+/g, " ").trim();
  out.push({ slug, title, meta_description: desc, body });
  console.log("OK", slug, body.length, [...names].join(","));
}
fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync("src/data/seed-pages.json", JSON.stringify(out, null, 1));
