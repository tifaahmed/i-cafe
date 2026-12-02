import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { entity, NAV_LOCATIONS } from "@/lib/entities";
import { listRows } from "@/lib/crud";
import { moveEntity, togglePublished, trashEntity } from "../../../actions";

export default async function EntityList({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { entity: key } = await params;
  const { saved } = await searchParams;
  const e = entity(key);
  if (!e) notFound();
  const user = await requirePerm(`${e.perm}.view`);
  const canCreate = holds(user, `${e.perm}.create`), canEdit = holds(user, `${e.perm}.edit`), canHide = holds(user, `${e.perm}.hide`), canTrash = holds(user, `${e.perm}.trash`);
  const rows = listRows(e);
  const loc = Object.fromEntries(NAV_LOCATIONS);
  const cols = [e.title, ...(e.extra ?? [])];
  const label = (n: string) => e.fields.find((f) => f.name === n)?.label ?? n;
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div><h1>{e.plural}</h1><p className="sub">{rows.length} عنصر. التغيير بينزل في الموقع فورًا.</p></div>
        {canCreate && <a className="btn" href={`/ibusinessc/e/${key}/new`}>+ إضافة {e.label}</a>}
      </div>
      {saved && <div className="msg ok" role="status">تم الحفظ والنشر.</div>}
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr>{cols.map((c) => <th key={c}>{label(c)}</th>)}<th>الحالة</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)} className={r.published ? "" : "off"}>
                {cols.map((c, i) => (
                  <td key={c}>{i === 0 ? <>{r.parent_id ? "↳ " : ""}{canEdit ? <a href={`/ibusinessc/e/${key}/${r.id}`}>{String(r[c] ?? "")}</a> : String(r[c] ?? "")}</> : c === "location" ? loc[String(r[c])] ?? String(r[c]) : <span dir="ltr">{String(r[c] ?? "")}</span>}</td>
                ))}
                <td><span className={`pill ${r.published ? "ok" : "warn"}`}>{r.published ? "ظاهر" : "مخفي"}</span></td>
                <td>
                  <div className="row">
                    {canEdit && <form action={moveEntity.bind(null, key, Number(r.id), -1)}><button className="btn ghost sm" aria-label="لفوق">↑</button></form>}
                    {canEdit && <form action={moveEntity.bind(null, key, Number(r.id), 1)}><button className="btn ghost sm" aria-label="لتحت">↓</button></form>}
                    {canHide && <form action={togglePublished.bind(null, key, Number(r.id), !r.published)}><button className="btn ghost sm">{r.published ? "إخفاء" : "إظهار"}</button></form>}
                    {canEdit && <a className="btn ghost sm" href={`/ibusinessc/e/${key}/${r.id}`}>تعديل</a>}
                    {canTrash && <form action={trashEntity.bind(null, key, Number(r.id))}><button className="btn danger sm">للسلة</button></form>}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={cols.length + 2}>لا يوجد عناصر. اضغط «إضافة».</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
