"use client";
import MediaImage from "./MediaImage";
import { useActionState, useState } from "react";
import { ExternalLink, List, Save } from "lucide-react";
import type { Field } from "@/lib/entities";

type State = { error?: string } | undefined;
export default function EntityForm({ action, fields, values, parents, published, sort, backHref, links = [], meta }: {
  action: (prev: State, form: FormData) => Promise<State>;
  fields: Field[]; values: Record<string, string | number | null>;
  parents?: { id: number; label: string }[]; published: boolean; sort?: number | null; backHref: string; links?: { url: string; label: string }[]; meta?: string;
}) {
  const [state, act, pending] = useActionState(action, undefined);
  const [tab, setTab] = useState<"main" | "seo">("main");
  const [lens, setLens] = useState<Record<string, number>>(() => Object.fromEntries(fields.filter((f) => f.seo).map((f) => [f.name, String(values[f.name] ?? "").length])));
  const hasSeo = fields.some((f) => f.seo);
  const lim = (f: Field) => (f.seo === "title" ? "حتى 58 حرف" : "من 70 إلى 160 حرف");
  return (
    <form action={act} encType="multipart/form-data">
      <div className="docbar">
        <span className="hint grow">{meta}</span>
        <a className="btn ghost" href={backHref}><List size={16} aria-hidden />القايمة</a>
        {links.map((l) => <a key={l.url} className="btn ghost" href={l.url} target="_blank" rel="noopener"><ExternalLink size={16} aria-hidden />على الموقع: {l.label}</a>)}
        <button className="btn" disabled={pending}><Save size={16} aria-hidden />{pending ? "جارٍ الحفظ…" : "حفظ"}</button>
      </div>
      {state?.error && <div className="msg err" role="alert">{state.error}</div>}
      {hasSeo && <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "main"} onClick={() => setTab("main")}>البيانات</button>
        <button type="button" role="tab" aria-selected={tab === "seo"} onClick={() => setTab("seo")}>SEO</button>
      </div>}
      <div className="docgrid">
      <div className="card fields">
      {fields.map((f) => {
        const v = values[f.name] ?? "";
        return (
          <div key={f.name} className={["textarea", "markdown", "image"].includes(f.type) ? "full" : undefined} hidden={hasSeo && (tab === "seo") !== !!f.seo}>
            <label htmlFor={f.name}>{f.label}{f.required && <span className="req" aria-hidden="true"> *</span>}</label>
            {f.type === "textarea" || f.type === "markdown" ? <textarea id={f.name} name={f.name} defaultValue={String(v)} />
              : f.type === "select" || f.type === "icon" ? <select id={f.name} name={f.name} defaultValue={String(v)}>{f.options?.map(([val, lab]) => <option key={val} value={val}>{lab}</option>)}</select>
              : f.type === "parent" ? <select id={f.name} name={f.name} defaultValue={String(v)}><option value="">— رابط رئيسي —</option>{parents?.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
              : f.type === "image" ? (<>
                  {v ? <p><MediaImage src={String(v)} width={120} height={80} style={{ width: 120, height: 80 }} /></p> : null}
                  <input id={f.name} name={f.name} type="text" defaultValue={String(v)} dir="ltr" placeholder="/images/… أو ارفع صورة" />
                  <input name={`${f.name}__file`} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" style={{ marginTop: 6 }} />
                </>)
              : <input id={f.name} name={f.name} type={f.type === "number" ? "number" : "text"} defaultValue={String(v)} dir={f.type === "url" || f.type === "slug" ? "ltr" : undefined} required={f.required} onChange={f.seo ? (ev) => setLens((l) => ({ ...l, [f.name]: ev.target.value.length })) : undefined} />}
            {f.seo && <div className="hint">{lim(f)} — الحالي {lens[f.name] ?? 0}</div>}
            {f.hint && <div className="hint">{f.hint}</div>}
          </div>
        );
      })}
      </div>
      <aside className="card">
        <label className="check"><input type="checkbox" name="published" defaultChecked={published} /> ظاهر في الموقع</label>
        <label htmlFor="sort">الترتيب (الأصغر يظهر أولًا)</label>
        <input id="sort" name="sort" type="number" defaultValue={sort ?? ""} />
      </aside>
      </div>
    </form>
  );
}
