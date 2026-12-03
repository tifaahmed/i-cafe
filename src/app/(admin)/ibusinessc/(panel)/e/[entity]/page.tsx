import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { entity, NAV_LOCATIONS } from "@/lib/entities";
import { countsOf, getRow, listPage, suggest, usagesOf, type Row } from "@/lib/crud";
import Link from "next/link";
import DragSort from "@/components/admin/DragSort";
import QuickView from "@/components/admin/QuickView";
import { PER_PAGES, parseState, qs, toListQuery } from "@/lib/table-query";
import { fmtDateTime } from "@/lib/datetime";
import { ArrowDown, ArrowUp, ArrowUpDown, ChartColumn, Download, GripVertical, X, ExternalLink, Eye, EyeOff, Info, Pencil, Plus, Trash2 } from "lucide-react";
import FilterCard from "@/components/admin/FilterCard";
import ConfirmForm from "@/components/admin/ConfirmForm";
import MediaImage from "@/components/admin/MediaImage";
import Icon from "@/components/Icon";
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
  const filterable = e.fields.filter((f) => !f.secret && f.type !== "image" && f.type !== "parent");
  const options = (f: (typeof filterable)[number]) => (["textarea", "markdown"].includes(f.type) ? [] : suggest(e, f.name, "", 100));
  const sortHref = (c: string) => base + qs(st, { sort: c, dir: st.sort === c && st.dir === "asc" ? "desc" : "asc", page: 1 });
  const val = (r: Record<string, unknown>, c: string) => (c === "location" ? loc[String(r[c])] ?? String(r[c]) : c === "created_at" || c === "updated_at" ? fmtDateTime(r[c] as string) : String(r[c] ?? ""));
  const chips: [string, string, number][] = [["all", "الكل", counts.all], ["published", "ظاهر", counts.published], ["hidden", "مخفي", counts.hidden]];
  const picture = e.fields.find((f) => f.type === "image"), iconField = e.fields.find((f) => f.type === "icon");
  const active = (st.q ? 1 : 0) + Object.keys(st.f).length + (st.from ? 1 : 0) + (st.to ? 1 : 0);
  const sortIcon = (c: string) => (st.sort !== c ? <ArrowUpDown size={14} aria-hidden /> : st.dir === "asc" ? <ArrowUp size={14} aria-hidden /> : <ArrowDown size={14} aria-hidden />);
  const status = (r: Record<string, unknown>) => <span className={`pill ${r.published ? "ok" : "warn"}`}>{r.published ? "ظاهر" : "مخفي"}</span>;
  const here = qs(st);
  const quickHref = (id: unknown) => `${base}${here}${here ? "&" : "?"}quick=${id}`;
  const handle = (r: Record<string, unknown>) => <Link className="btn view sm" href={quickHref(r.id)} scroll={false} aria-label={`عرض سريع ${r.id}`} title="عرض سريع"><Eye size={14} aria-hidden />{String(r.id)}</Link>;
  const draggable = canEdit && !st.trash && st.sort === "sort" && st.dir === "asc" && active === 0 && st.show === "all" && st.view === "rows";
  const goneText = (r: Record<string, unknown>) => {
    const used = usagesOf(e, r as Row);
    return <><p>تنقل «{String(r[e.title] ?? "")}» لسلة المحذوفات؟ تقدر تسترجعه من هناك.</p>{used.length > 0 && <div className="msg warn"><b>بيستخدمه:</b><ul>{used.map((u) => <li key={u.label}>{u.label}: {u.n}</li>)}</ul></div>}</>;
  };
  const quick = Number(Array.isArray(sp.quick) ? sp.quick[0] : sp.quick) || 0;
  const peek = quick ? getRow(e, quick) : undefined;
  const optionLabel = (name: string, v: string) => e.fields.find((f) => f.name === name)?.options?.find(([k]) => k === v)?.[1] ?? v;
  const applied: [string, string][] = [
    ...(st.q ? [[`بحث: ${st.q}`, base + qs(st, { q: "", page: 1 })] as [string, string]] : []),
    ...(st.from ? [[`من: ${st.from}`, base + qs(st, { from: "", page: 1 })] as [string, string]] : []),
    ...(st.to ? [[`إلى: ${st.to}`, base + qs(st, { to: "", page: 1 })] as [string, string]] : []),
    ...Object.entries(st.f).map(([k, v]) => [`${label(k)}: ${optionLabel(k, v)}`, base + qs(st, { [`f_${k}`]: "", page: 1 })] as [string, string]),
  ];
  const weekAgo = new Date(Date.now() - 6 * 86400_000).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const week = listPage(e, toListQuery({ ...st, q: "", f: {}, show: "all", trash: false, from: weekAgo, to: "", page: 1 })).total;
  const numbers: [string, number, string][] = [["الكل", counts.all, base], ["ظاهر", counts.published, `${base}?show=published`], ["مخفي", counts.hidden, `${base}?show=hidden`], ["اتضاف آخر 7 أيام", week, `${base}?from=${weekAgo}`], ["في السلة", counts.trash, `${base}?trash=1`]];
  const visual = (r: Record<string, unknown>) => (picture && r[picture.name] ? <MediaImage src={String(r[picture.name])} width={72} height={48} /> : iconField ? <span className="icon-tile"><Icon name={String(r[iconField.name])} /></span> : null);
  const actions = (r: Record<string, unknown>) => (st.trash ? <a className="btn ghost sm" href="/ibusinessc/trash">افتح السلة</a> : (
    <div className="acts">
      {canEdit && st.sort === "sort" && <form action={moveEntity.bind(null, key, Number(r.id), -1)}><button className="btn ghost icon" aria-label="لفوق" title="لفوق"><ArrowUp size={14} aria-hidden /></button></form>}
      {canEdit && st.sort === "sort" && <form action={moveEntity.bind(null, key, Number(r.id), 1)}><button className="btn ghost icon" aria-label="لتحت" title="لتحت"><ArrowDown size={14} aria-hidden /></button></form>}
      {canHide && <form action={togglePublished.bind(null, key, Number(r.id), !r.published)}><button className="btn ghost icon" aria-label={r.published ? "إخفاء" : "إظهار"} title={r.published ? "إخفاء" : "إظهار"}>{r.published ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}</button></form>}
      {e.siteLinks(r).slice(0, 1).map((l) => <a key={l.url} className="btn ghost icon" href={l.url} target="_blank" rel="noopener" title={`على الموقع: ${l.label}`} aria-label={`على الموقع: ${l.label}`}><ExternalLink size={14} aria-hidden /></a>)}
      {canEdit && <a className="btn edit icon" href={`${base}/${r.id}`} title="تعديل" aria-label="تعديل"><Pencil size={14} aria-hidden /></a>}
      {canTrash && <ConfirmForm action={trashEntity.bind(null, key, Number(r.id))} className="btn danger icon" title="حذف" label={<Trash2 size={14} aria-hidden />} message={goneText(r)} confirmLabel="انقل لسلة المحذوفات" />}
    </div>
  ));
  const empty = active ? "مفيش نتائج بالفلتر ده." : "لا يوجد عناصر. اضغط «إضافة».";
  return (
    <>
      <div className="pagehead">
        <h1>{e.plural}<span className="info" title="التغيير بينزل في الموقع فورًا."><Info size={18} aria-label="التغيير بينزل في الموقع فورًا." /></span></h1>
        <div className="row">
          {e.trash !== false && <a className={`btn ghost${st.trash ? " on" : ""}`} href={base + qs(st, { trash: st.trash ? 0 : 1, show: "all", page: 1 })}><Trash2 size={16} aria-hidden />سلة المحذوفات ({counts.trash})</a>}
          {canCreate && <a className="btn" href={`${base}/new`}><Plus size={16} aria-hidden />إضافة {e.label}</a>}
        </div>
      </div>
      <FilterCard id="filters" base={base} active={active} total={total} actions={<>
        {chips.map(([v, l, n]) => <a key={v} className={`btn sm${!st.trash && st.show === v ? "" : " ghost"}`} href={base + qs(st, { show: v, trash: 0, page: 1 })}>{l} {n}</a>)}
        {holds(user, `${e.perm}.export`) && <a className="btn ghost sm" href={`/ibusinessc/export/${key}${qs(st)}`}><Download size={16} aria-hidden />تحميل Excel</a>}
        {active > 0 && <a className="btn ghost sm" href={base}>مسح الكل</a>}
      </>} extra={<>
        {applied.length > 0 && <div className="seg applied">{applied.map(([t, href]) => <a key={t} className="btn ghost sm" href={href}>{t}<X size={14} aria-hidden /></a>)}</div>}
        <details className="numbers"><summary className="btn ghost sm"><ChartColumn size={16} aria-hidden />عرض الأرقام</summary><div className="stats">{numbers.map(([t, n, href]) => <a key={t} className="tile" href={href}><b>{n}</b><span>{t}</span></a>)}</div></details>
      </>}>
        <label>بحث<input type="search" name="q" defaultValue={st.q} placeholder="ابحث…" /></label>
        <label>أنشئ من<input type="date" name="from" defaultValue={st.from} /></label>
        <label>أنشئ إلى<input type="date" name="to" defaultValue={st.to} /></label>
        {filterable.map((f) => <label key={f.name}>{f.label}{f.type === "select" || f.type === "bool" || f.type === "icon"
          ? <select name={`f_${f.name}`} defaultValue={st.f[f.name] ?? ""}><option value="">الكل</option>{f.type === "bool" ? <><option value="1">نعم</option><option value="0">لا</option></> : (f.options ?? []).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          : <><input type="text" name={`f_${f.name}`} defaultValue={st.f[f.name] ?? ""} placeholder="يحتوي على…" list={`s-${f.name}`} autoComplete="off" /><datalist id={`s-${f.name}`}>{options(f).map((o) => <option key={o.value} value={o.value}>{o.n} سجل</option>)}</datalist></>}</label>)}
        <input type="hidden" name="sort" value={st.sort} /><input type="hidden" name="dir" value={st.dir} />
        {st.trash && <input type="hidden" name="trash" value="1" />}{st.show !== "all" && <input type="hidden" name="show" value={st.show} />}
      </FilterCard>
      <section className="tablecard">
        {st.view === "cards" ? (
          <div className="grid pad">
            {rows.map((r) => (
              <article key={String(r.id)} className="card item">
                <div className="row">{handle(r)}{visual(r)}</div>
                <b>{String(r[e.title] ?? "")}</b>
                {cols.slice(1).map((c) => <p key={c} className="hint">{label(c)}: {val(r, c)}</p>)}
                <div className="row">{status(r)}</div>
                {actions(r)}
              </article>
            ))}
            {rows.length === 0 && <p className="hint">{empty}</p>}
          </div>
        ) : (
          <div className="scroll">
            <table className="rtable" id="rows">
              <thead><tr><th>#</th>{(picture || iconField) && <th>{(picture ?? iconField)!.label}</th>}{cols.map((c) => <th key={c} aria-sort={st.sort === c ? (st.dir === "asc" ? "ascending" : "descending") : undefined}><a href={sortHref(c)}>{label(c)}{sortIcon(c)}</a></th>)}<th>الحالة</th><th><a href={sortHref("updated_at")}>آخر تعديل{sortIcon("updated_at")}</a></th><th aria-label="العمليات" /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={String(r.id)} className={r.published ? "" : "off"} data-id={String(r.id)} data-group={e.key === "nav" ? `${r.location}|${r.parent_id}` : ""}>
                    <td data-label="#"><span className="row nowrap">{draggable && <span className="grip" draggable title="اسحب لتغيير الترتيب"><GripVertical size={16} aria-hidden /></span>}{handle(r)}</span></td>
                    {(picture || iconField) && <td data-label={(picture ?? iconField)!.label}>{visual(r)}</td>}
                    {cols.map((c, i) => <td key={c} data-label={label(c)}>{i === 0 ? <b className="long">{r.parent_id ? "↳ " : ""}{val(r, c)}</b> : c === "location" || c === "created_at" || c === "updated_at" ? val(r, c) : <span className="long" dir="auto">{val(r, c)}</span>}</td>)}
                    <td data-label="الحالة">{status(r)}</td>
                    <td data-label="آخر تعديل" className="date">{fmtDateTime(r.updated_at as string)}</td>
                    <td className="last">{actions(r)}</td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={cols.length + 5}>{empty}</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        {draggable && <DragSort entity={key} tableId="rows" />}
        <footer className="tabletools">
          <label className="inline">في الصفحة<select form="filters" name="per" defaultValue={st.per}>{PER_PAGES.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <span className="hint">{total} سجل</span>
          {pages > 1 && <div className="row">{page > 1 && <a className="btn ghost sm" href={base + qs(st, { page: page - 1 })}>السابق</a>}<span className="hint">صفحة {page} من {pages}</span>{page < pages && <a className="btn ghost sm" href={base + qs(st, { page: page + 1 })}>التالي</a>}</div>}
          <span className="grow" />
          <label className="inline">العرض<select form="filters" name="view" defaultValue={st.view}><option value="rows">جدول</option><option value="cards">كروت</option></select></label>
          <details className="cols"><summary className="btn ghost sm">الأعمدة</summary><div className="menu">{[...e.fields.filter((f) => !f.secret && f.type !== "image").map((f) => f.name), "created_at", "updated_at"].map((c) => <label key={c}><input form="filters" type="checkbox" name="colpick" value={c} defaultChecked={cols.includes(c)} />{label(c)}</label>)}</div></details>
        </footer>
      </section>
      {peek && (
        <QuickView key={quick} title={String(peek[e.title] ?? "")} closeHref={base + here}>
          <dl className="peek">
            {e.fields.filter((f) => !f.secret).map((f) => <div key={f.name}><dt>{f.label}</dt><dd>{f.type === "image" ? (peek[f.name] ? <MediaImage src={String(peek[f.name])} width={160} height={100} style={{ width: 160, height: 100 }} /> : "—") : <span className="long">{optionLabel(f.name, String(peek[f.name] ?? "")) || "—"}</span>}</dd></div>)}
            <div><dt>الحالة</dt><dd>{peek.deleted_at ? <span className="pill bad">في السلة</span> : status(peek)}</dd></div>
            <div><dt>تاريخ الإضافة</dt><dd>{fmtDateTime(peek.created_at as string)}</dd></div>
            <div><dt>آخر تعديل</dt><dd>{fmtDateTime(peek.updated_at as string)}</dd></div>
          </dl>
          <div className="row">{canEdit && !peek.deleted_at && <a className="btn edit" href={`${base}/${peek.id}`}><Pencil size={14} aria-hidden />تعديل</a>}{!peek.deleted_at && e.siteLinks(peek).map((l) => <a key={l.url} className="btn ghost" href={l.url} target="_blank" rel="noopener"><ExternalLink size={14} aria-hidden />على الموقع: {l.label}</a>)}</div>
        </QuickView>
      )}
    </>
  );
}
