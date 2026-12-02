import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { entity, NAV_LOCATIONS } from "@/lib/entities";
import { countsOf, listPage } from "@/lib/crud";
import { PER_PAGES, parseState, qs, toListQuery } from "@/lib/table-query";
import { fmtDateTime } from "@/lib/datetime";
import { moveEntity, togglePublished, trashEntity } from "../../../actions";

export const dynamic = "force-dynamic";
type SP = Record<string, string | string[] | undefined>;

export default async function EntityList({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<SP> }) {
  const { entity: key } = await params;
  const sp = await searchParams;
  const e = entity(key);
  if (!e) notFound();
  const user = await requirePerm(`${e.perm}.view`);
  const canCreate = holds(user, `${e.perm}.create`), canEdit = holds(user, `${e.perm}.edit`), canHide = holds(user, `${e.perm}.hide`), canTrash = holds(user, `${e.perm}.trash`);
  const st = parseState(e, sp);
  const { rows, total, page, pages } = listPage(e, toListQuery(st));
  const counts = countsOf(e);
  const loc = Object.fromEntries(NAV_LOCATIONS);
  const cols = st.cols ?? [e.title, ...(e.extra ?? [])];
  const label = (n: string) => ({ created_at: "تاريخ الإضافة", updated_at: "آخر تعديل" } as Record<string, string>)[n] ?? e.fields.find((f) => f.name === n)?.label ?? n;
  const base = `/ibusinessc/e/${key}`;
  const filterable = e.fields.filter((f) => !f.secret && ["text", "select", "bool", "slug"].includes(f.type)).slice(0, 4);
  const sortHref = (c: string) => base + qs(st, { sort: c, dir: st.sort === c && st.dir === "asc" ? "desc" : "asc", page: 1 });
  const val = (r: Record<string, unknown>, c: string) => (c === "location" ? loc[String(r[c])] ?? String(r[c]) : c === "created_at" || c === "updated_at" ? fmtDateTime(r[c] as string) : String(r[c] ?? ""));
  const tiles: [string, string, number][] = [["all", "الكل", counts.all], ["published", "ظاهر", counts.published], ["hidden", "مخفي", counts.hidden]];
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div><h1>{e.plural}</h1><p className="sub">{total} نتيجة{st.trash ? " في السلة" : ""}. التغيير بينزل في الموقع فورًا.</p></div>
        <div className="row">{holds(user, `${e.perm}.export`) && <a className="btn ghost" href={`/ibusinessc/export/${key}${qs(st)}`}>تصدير Excel</a>}
        {canCreate && <a className="btn" href={`${base}/new`}>+ إضافة {e.label}</a>}</div>
      </div>
      <div className="row" style={{ marginBottom: 12 }}>
        {tiles.map(([v, l, n]) => <a key={v} className={`btn ghost sm${!st.trash && st.show === v ? " on" : ""}`} href={base + qs(st, { show: v, trash: 0, page: 1 })}>{l} <b>{n}</b></a>)}
        {holds(user, `${e.perm}.view`) && e.trash !== false && <a className={`btn ghost sm${st.trash ? " on" : ""}`} href={base + qs(st, { trash: 1, show: "all", page: 1 })}>السلة <b>{counts.trash}</b></a>}
      </div>
      <form method="get" className="card" style={{ padding: 12 }}>
        <div className="row">
          <input type="search" name="q" defaultValue={st.q} placeholder="ابحث…" aria-label="بحث" style={{ maxWidth: 260 }} />
          {filterable.map((f) => f.type === "select" || f.type === "bool" ? (
            <select key={f.name} name={`f_${f.name}`} defaultValue={st.f[f.name] ?? ""} aria-label={f.label} style={{ maxWidth: 180 }}>
              <option value="">{f.label}: الكل</option>
              {f.type === "bool" ? <><option value="1">نعم</option><option value="0">لا</option></> : (f.options ?? []).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ) : <input key={f.name} type="text" name={`f_${f.name}`} defaultValue={st.f[f.name] ?? ""} placeholder={f.label} aria-label={f.label} style={{ maxWidth: 160 }} />)}
          <label className="hint">من <input type="date" name="from" defaultValue={st.from} /></label>
          <label className="hint">إلى <input type="date" name="to" defaultValue={st.to} /></label>
          <select name="per" defaultValue={st.per} aria-label="عدد الصفوف" style={{ maxWidth: 90 }}>{PER_PAGES.map((n) => <option key={n} value={n}>{n}</option>)}</select>
          <select name="view" defaultValue={st.view} aria-label="العرض" style={{ maxWidth: 110 }}><option value="rows">جدول</option><option value="cards">كروت</option></select>
          <input type="hidden" name="sort" value={st.sort} /><input type="hidden" name="dir" value={st.dir} />
          {st.trash && <input type="hidden" name="trash" value="1" />}{st.show !== "all" && <input type="hidden" name="show" value={st.show} />}
          <details><summary className="btn ghost">الأعمدة</summary><div className="opts">{[...e.fields.filter((f) => !f.secret && f.type !== "image").map((f) => f.name), "created_at", "updated_at"].map((c) => <label key={c}><input type="checkbox" name="colpick" value={c} defaultChecked={cols.includes(c)} /><span>{label(c)}</span></label>)}</div></details>
          <button className="btn">تطبيق</button>
          <a className="btn ghost" href={base}>مسح الفلاتر</a>
        </div>
      </form>
      {st.view === "cards" ? (
        <div className="grid">
          {rows.map((r) => (
            <div key={String(r.id)} className={`card${r.published ? "" : " off"}`}>
              <b>{String(r[e.title] ?? "")}</b>
              {cols.slice(1).map((c) => <p key={c} className="hint">{label(c)}: {val(r, c)}</p>)}
              <div className="row">{canEdit && <a className="btn ghost sm" href={`${base}/${r.id}`}>تعديل</a>}<span className={`pill ${r.published ? "ok" : "warn"}`}>{r.published ? "ظاهر" : "مخفي"}</span></div>
            </div>
          ))}
          {rows.length === 0 && <p>لا يوجد نتائج.</p>}
        </div>
      ) : (
        <div className="card" style={{ overflowX: "auto" }}>
          <table>
            <thead><tr>{cols.map((c) => <th key={c} aria-sort={st.sort === c ? (st.dir === "asc" ? "ascending" : "descending") : undefined}><a href={sortHref(c)}>{label(c)}{st.sort === c ? (st.dir === "asc" ? " ▲" : " ▼") : ""}</a></th>)}<th>الحالة</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={String(r.id)} className={r.published ? "" : "off"}>
                  {cols.map((c, i) => (
                    <td key={c}>{i === 0 ? <>{r.parent_id ? "↳ " : ""}{canEdit && !st.trash ? <a href={`${base}/${r.id}`}>{val(r, c)}</a> : val(r, c)}</> : c === "location" || c === "created_at" || c === "updated_at" ? val(r, c) : <span dir="ltr">{val(r, c)}</span>}</td>
                  ))}
                  <td><span className={`pill ${r.published ? "ok" : "warn"}`}>{r.published ? "ظاهر" : "مخفي"}</span></td>
                  <td>
                    {!st.trash && <div className="row">
                      {canEdit && st.sort === "sort" && <form action={moveEntity.bind(null, key, Number(r.id), -1)}><button className="btn ghost sm" aria-label="لفوق">↑</button></form>}
                      {canEdit && st.sort === "sort" && <form action={moveEntity.bind(null, key, Number(r.id), 1)}><button className="btn ghost sm" aria-label="لتحت">↓</button></form>}
                      {canHide && <form action={togglePublished.bind(null, key, Number(r.id), !r.published)}><button className="btn ghost sm">{r.published ? "إخفاء" : "إظهار"}</button></form>}
                      {canEdit && <a className="btn ghost sm" href={`${base}/${r.id}`}>تعديل</a>}
                      {e.siteLinks(r).slice(0, 1).map((l) => <a key={l.url} className="btn ghost sm" href={l.url} target="_blank" rel="noopener">على الموقع: {l.label}</a>)}
                      {canTrash && <form action={trashEntity.bind(null, key, Number(r.id))}><button className="btn danger sm">للسلة</button></form>}
                    </div>}
                    {st.trash && <a className="btn ghost sm" href="/ibusinessc/trash">افتح السلة</a>}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={cols.length + 2}>{st.q || Object.keys(st.f).length || st.from || st.to ? "مفيش نتائج بالفلتر ده." : "لا يوجد عناصر. اضغط «إضافة»."}</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && <div className="row" style={{ marginTop: 12 }}>{page > 1 && <a className="btn ghost sm" href={base + qs(st, { page: page - 1 })}>السابق</a>}<span className="hint">صفحة {page} من {pages}</span>{page < pages && <a className="btn ghost sm" href={base + qs(st, { page: page + 1 })}>التالي</a>}</div>}
    </>
  );
}
