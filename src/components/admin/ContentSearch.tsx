"use client";
import { useEffect, useRef, useState } from "react";
import { DatabaseZap } from "lucide-react";

type Kind = "whole" | "start" | "end" | "inside";
type Summary = { total: number; records: number; tables: number; kinds: Record<Kind, number>; words: { word: string; kind: Kind; count: number }[] };
type FieldHit = { field: string; lang?: string; before: string; hit: string; after: string; count: number };
type RecordHit = { title: string; fields: FieldHit[]; editUrl: string; openUrl?: string; trashed: boolean; deletedAt?: string; trashUrl?: string };
type TableHit = { table: string; label: string; total: number; shown: number; records: RecordHit[] };
type Result = {
  q: string; error?: string; builtIn?: boolean;
  db?: { tables: TableHit[]; summary: Summary } | null;
  pages?: { pages: { path: string; title: string; count: number; whole: number; href: string }[]; scanned: number; summary: Summary; error?: string } | null;
};

const KIND_LABEL: Record<Kind, [string, string]> = {
  whole: ["كلمة كاملة", "مثال: «iso» تلاقي كلمة iso لوحدها"],
  start: ["أول الكلمة", "مثال: «iso» تلاقي isolate"],
  end: ["آخر الكلمة", "مثال: «iso» تلاقي CISO"],
  inside: ["وسط الكلمة", "مثال: «iso» تلاقي advisory"],
};
const KIND_COLOR: Record<Kind, string> = { whole: "ok", start: "warn", end: "bad", inside: "" };
const WHERE: [string, string][] = [["db", "اللوحة وقاعدة البيانات"], ["pages", "صفحات الموقع"], ["both", "الاتنين"]];

function Panel({ title, s, extra }: { title: string; s: Summary; extra?: string }) {
  return (
    <div className="card" style={{ marginBottom: 10 }}>
      <b>{title}</b> <span className="hint">{extra}</span>
      <div className="row" style={{ margin: "8px 0" }}>
        {(Object.keys(KIND_LABEL) as Kind[]).map((k) => <span key={k} className={`pill ${KIND_COLOR[k]}`}>{KIND_LABEL[k][0]}: {s.kinds[k]}</span>)}
      </div>
      {s.words.length > 0 && <div className="row">{s.words.map((w) => <span key={w.kind + w.word} className={`pill ${KIND_COLOR[w.kind]}`}>{w.word} × {w.count}</span>)}</div>}
      <div className="hint">الأعداد دي لكل التطابقات حتى لو النتائج المعروضة أقل.</div>
    </div>
  );
}

export default function ContentSearch() {
  const [q, setQ] = useState("");
  const [where, setWhere] = useState("both");
  const [kinds, setKinds] = useState<Kind[]>([]);
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const seq = useRef(0);

  useEffect(() => { // choices are remembered in the browser
    try {
      const w = localStorage.getItem("ic.search.where"); if (w) setWhere(w);
      const k = localStorage.getItem("ic.search.kinds"); if (k) setKinds(JSON.parse(k));
    } catch { /* ignore */ }
  }, []);

  const run = (text: string, w = where, k = kinds) => {
    clearTimeout(timer.current);
    if ([...text.trim()].length < 2) { setRes(null); setBusy(false); return; }
    setBusy(true);
    const my = ++seq.current;
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch(`/ibusinessc/api/search?q=${encodeURIComponent(text.trim())}&where=${w}&kinds=${k.join(",")}`, { cache: "no-store" });
        const j = await r.json();
        if (my === seq.current) setRes(r.ok ? j : { q: text, error: j.error || "حصل خطأ أثناء البحث." });
      } catch {
        if (my === seq.current) setRes({ q: text, error: "تعذّر الاتصال بالسيرفر. جرّب تاني." });
      } finally { if (my === seq.current) setBusy(false); }
    }, w === "db" ? 450 : 700);
  };
  const pickWhere = (w: string) => { setWhere(w); localStorage.setItem("ic.search.where", w); run(q, w); };
  const toggleKind = (k: Kind) => {
    const next = kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k];
    setKinds(next); localStorage.setItem("ic.search.kinds", JSON.stringify(next)); run(q, where, next);
  };
  const Mark = ({ f }: { f: FieldHit }) => <>{f.before}<mark>{f.hit}</mark>{f.after}</>;

  return (
    <div className="card search">
      <header className="cardhead"><span className="tile-icon"><DatabaseZap size={20} aria-hidden /></span><div><h2>الكلام ده فين؟</h2><p className="hint">اكتب أي كلام بالعربي أو الإنجليزي تلاقي مكانه وتعدله.</p></div></header>
      <input type="search" value={q} onChange={(e) => { setQ(e.target.value); run(e.target.value); }} maxLength={120} placeholder="اكتب أي كلمة أو جملة (عربي أو English)" aria-label="الكلام ده فين؟" />
      <div className="seg" role="group" aria-label="مكان البحث">
        {WHERE.map(([k, l]) => <button type="button" key={k} className={`btn sm${where === k ? "" : " ghost"}`} aria-pressed={where === k} onClick={() => pickWhere(k)}>{l}</button>)}
      </div>
      <div className="seg" role="group" aria-label="مكان الكلمة جوه الكلمة">
        <span className="hint">التطابق:</span>
        <button type="button" className={`btn sm${kinds.length === 0 || kinds.length === 4 ? "" : " ghost"}`} onClick={() => { setKinds([]); localStorage.setItem("ic.search.kinds", "[]"); run(q, where, []); }}>في أي مكان</button>
        {(Object.keys(KIND_LABEL) as Kind[]).map((k) => <button type="button" key={k} title={KIND_LABEL[k][1]} className={`btn sm${kinds.includes(k) && kinds.length < 4 ? "" : " ghost"}`} aria-pressed={kinds.includes(k)} onClick={() => toggleKind(k)}>{KIND_LABEL[k][0]}</button>)}
      </div>
      {busy && <p className="hint" role="status">بنبحث…</p>}
      <div className="results" aria-live="polite">
        {res?.error && <div className="msg err" role="alert">{res.error}</div>}
        {res && !res.error && (
          <>
            {res.db && (res.db.summary.total > 0
              ? <Panel title="في اللوحة وقاعدة البيانات" s={res.db.summary} extra={`لقيناه ${res.db.summary.total} مرة في ${res.db.summary.records} سجل من ${res.db.summary.tables} جدول`} />
              : <div className="msg soft">مفيش حاجة في اللوحة وقاعدة البيانات.</div>)}
            {res.pages && !res.pages.error && (res.pages.summary.total > 0
              ? <Panel title="في صفحات الموقع" s={res.pages.summary} extra={`لقيناه ${res.pages.summary.total} مرة في ${res.pages.summary.records} صفحة، وككلمة كاملة في ${res.pages.pages.filter((p) => p.whole > 0).length} صفحة`} />
              : <div className="msg soft">مفيش حاجة في صفحات الموقع ({res.pages.scanned} صفحة اتفحصت).</div>)}
            {res.pages?.error && <div className="msg err" role="alert">{res.pages.error}</div>}
            {res.builtIn && <div className="msg warn">الكلام ده موجود في صفحات الموقع بس مش في أي جدول — يعني مكتوب جوه التصميم نفسه.</div>}

            {res.db?.tables.map((t) => (
              <div key={t.table} className="card" style={{ marginBottom: 10 }}>
                <b>{t.label}</b> <span className="hint">({t.shown} من {t.total})</span>
                {t.records.map((r, i) => (
                  <div key={i} className={`hit${r.trashed ? " trash" : ""}`}>
                    {r.trashed && <p className="pill bad">في السلة{r.deletedAt ? ` — اتحذف ${r.deletedAt.slice(0, 10)}` : ""} — الموقع مش بيعرضه</p>}
                    <div><b>{r.title || "—"}</b></div>
                    {r.fields.map((f, j) => <div key={j} className="hint" style={{ color: "var(--ink)" }}>{f.field}{f.lang ? ` (${f.lang})` : ""}: <Mark f={f} />{f.count > 1 ? ` · ${f.count}×` : ""}</div>)}
                    <div className="row" style={{ marginTop: 6 }}>
                      {r.trashed ? <a className="btn sm" href={r.trashUrl}>افتح السلة</a> : <a className="btn sm" href={r.editUrl}>تعديل</a>}
                      {r.openUrl && !r.trashed && <a className="btn ghost sm" href={r.openUrl} target="_blank" rel="noreferrer">افتح الرابط</a>}
                    </div>
                  </div>
                ))}
              </div>
            ))}
            {res.pages && res.pages.pages.length > 0 && (
              <div className="card"><b>صفحات الموقع</b>
                {res.pages.pages.slice(0, 8).map((p) => (
                  <div key={p.path} className="hit"><a href={p.href} target="_blank" rel="noreferrer">{p.title.replace(/\s*\|.*$/, "")} <span dir="ltr" className="hint">{p.path}</span></a> <span className="pill">{p.count}</span></div>
                ))}
                {res.pages.pages.length > 8 && <div className="hint">و{res.pages.pages.length - 8} صفحات كمان</div>}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
