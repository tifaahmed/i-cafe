"use client";
import { useEffect, useMemo, useRef, useState } from "react";

type Place = { id: string; title: string; group: string; href: string; kind: "page" | "add" | "trash"; keywords: string };

// ---- normalisation: Arabic + English, typo tolerant --------------------------------------------
const norm = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[ً-ٰٟـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
const FILLER = new Set(["عايز", "عايزه", "عاوز", "عاوزه", "اريد", "ابغي", "افتح", "افتحلي", "وديني", "روحني", "خدني", "ودي", "ممكن", "لو", "سمحت", "على", "علي", "الى", "الي", "في", "فى", "ل", "لل", "ان", "اني", "انا", "من", "هنا", "صفحه", "صفحة", "i", "want", "to", "go", "open", "show", "me", "the", "a", "an", "please", "take", "my"].map(norm));
const ADD = new Set(["اضافه", "اضيف", "اضف", "اضافة", "جديد", "جديده", "انشاء", "انشئ", "اعمل", "عمل", "new", "create", "add", "make"].map(norm));
const TRASH = new Set(["سله", "سلة", "محذوفات", "المحذوفات", "استرجاع", "استرجع", "رجع", "مسحت", "محذوف", "trash", "restore", "deleted", "bin"].map(norm));
const SYN: Record<string, string[]> = { faq: ["اسئله", "سؤال", "اسئلة"], nav: ["قايمه", "قائمه", "منيو", "هيدر", "فوتر", "روابط", "menu", "header", "footer", "links"], tiles: ["بلاطات", "اقسام", "كاتيجوري", "categories"], services: ["خدمات", "خدمه", "service"], pages: ["صفحات", "مقال", "page"], store: ["منتجات", "منتج", "عروض", "عرض", "طلبات", "طلب", "مزامنه", "تحديث", "products", "offers", "orders", "sync"], hero: ["بانر", "رئيسي", "banner"], audit: ["سجل", "مراجعه", "تاريخ", "log", "history"], site: ["لوجو", "شعار", "فوتر", "logo", "seo"], home: ["الرئيسيه", "داشبورد", "dashboard"] };

function lev(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}
const tokMatch = (t: string, w: string) => {
  if (w.includes(t) || (t.length >= 3 && t.includes(w) && w.length >= 3)) return 1;
  const max = t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
  return max && lev(t, w, max) <= max ? 0.6 : 0;
};

function rank(places: Place[], query: string): Place[] {
  const all = norm(query).split(" ").filter(Boolean);
  const wantsAdd = all.some((t) => ADD.has(t));
  const wantsTrash = all.some((t) => TRASH.has(t));
  const toks = all.filter((t) => !FILLER.has(t) && !ADD.has(t) && !TRASH.has(t));
  if (!toks.length && !wantsAdd && !wantsTrash) return [];
  const scored = places.map((p) => {
    const words = norm(`${p.title} ${p.group} ${p.keywords} ${(SYN[p.id.replace(/^(e|add|g)-/, "")] ?? []).join(" ")}`).split(" ");
    let s = 0;
    for (const t of toks) { const best = Math.max(0, ...words.map((w) => tokMatch(t, w))); if (!best) return { p, s: 0 }; s += best; }
    if (wantsAdd) s += p.kind === "add" ? 2 : -0.5;
    if (wantsTrash) s += p.kind === "trash" ? 2 : -0.5;
    if (!toks.length) s = (wantsAdd && p.kind === "add") || (wantsTrash && p.kind === "trash") ? 1 : 0;
    else if (!wantsAdd && p.kind === "add") s -= 0.2;
    return { p, s };
  });
  return scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 6).map((x) => x.p);
}

export default function PlacesSearch({ places }: { places: Place[] }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => rank(places, q), [places, q]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); input.current?.focus(); input.current?.select(); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  const go = (p: Place) => { window.location.href = p.href; };
  return (
    <div className="card search">
      <h2>عايز تشتغل فين؟</h2>
      <input
        ref={input} type="search" value={q} aria-label="عايز تشتغل فين؟" role="combobox" aria-expanded={results.length > 0} aria-controls="places-list"
        placeholder="مثال: عايز اضيف سؤال · سلة المحذوفات · الفوتر"
        onChange={(e) => { setQ(e.target.value); setI(0); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(x + 1, results.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(x - 1, 0)); }
          else if (e.key === "Enter" && results[i]) go(results[i]);
          else if (e.key === "Escape") { setQ(""); input.current?.blur(); }
        }}
        style={{ border: "1px solid var(--brand)" }}
      />
      <div className="hint">اضغط <span className="kbd">/</span> أو <span className="kbd">Ctrl</span> + <span className="kbd">K</span> من أي مكان.</div>
      {q.trim() && (
        results.length ? (
          <ul className="place-list" id="places-list" role="listbox">
            {results.map((p, n) => (
              <li key={p.id} role="option" aria-selected={n === i}>
                <a href={p.href} className={n === i ? "on" : ""} onMouseEnter={() => setI(n)}>
                  <span>{p.kind === "add" ? "＋ " : p.kind === "trash" ? "🗑 " : ""}{p.title}</span><span className="hint">{p.group}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : <p className="hint" role="status">مفيش مكان مطابق. جرّب كلمات تانية.</p>
      )}
    </div>
  );
}
