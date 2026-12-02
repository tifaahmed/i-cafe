import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { entity } from "@/lib/entities";
import { getRow, listRows } from "@/lib/crud";
import EntityForm from "@/components/admin/EntityForm";
import { revertEntity, saveEntity } from "../../../../actions";
import { historyOf } from "@/lib/history";
import { holds } from "@/lib/permissions";

export default async function EntityEdit({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ location?: string }> }) {
  const { entity: key, id } = await params;
  const e = entity(key);
  if (!e) notFound();
  const isNew = id === "new";
  const me = await requirePerm(`${e.perm}.${isNew ? "create" : "edit"}`);
  const row = isNew ? undefined : getRow(e, Number(id));
  if (!isNew && !row) notFound();
  const parents = e.key === "nav" ? listRows(e).filter((r) => !r.parent_id && r.id !== row?.id).map((r) => ({ id: Number(r.id), label: String(r.label) })) : undefined;
  const values = row ?? Object.fromEntries(e.fields.map((f) => [f.name, f.type === "select" ? f.options?.[0]?.[0] ?? "" : ""]));
  return (
    <>
      <h1>{isNew ? `إضافة ${e.label}` : `تعديل ${e.label}`}</h1>
      <p className="sub"><a href={`/ibusinessc/e/${key}`}>← {e.plural}</a>{row && e.siteLinks(row).map((l) => <> · <a key={l.url} href={l.url} target="_blank" rel="noopener">على الموقع: {l.label}</a></>)}</p>
      <div className="card" style={{ maxWidth: 720 }}>
        {row?.deleted_at ? <div className="msg err">السجل ده في سلة المحذوفات — استرجعه الأول من «سلة المحذوفات».</div> : (
          <EntityForm
            action={saveEntity.bind(null, key, isNew ? null : Number(id))}
            fields={e.fields} values={values as Record<string, string | number | null>} parents={parents}
            published={row ? !!row.published : true} sort={row ? Number(row.sort) : null} backHref={`/ibusinessc/e/${key}`}
          />
        )}
      </div>
      {!isNew && (() => {
        const hist = historyOf(e, Number(id));
        return (
          <div className="card" style={{ maxWidth: 720 }}>
            <h2>سجل التعديلات ({hist.length})</h2>
            {hist.length === 0 && <p className="hint">مفيش تعديلات مسجّلة لسه.</p>}
            {hist.map((h) => (
              <div key={h.id} className="hit" style={{ borderStyle: "solid" }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <span><b>{({ create: "إضافة", update: "تعديل", trash: "حذف للسلة", restore: "استرجاع", publish: "إظهار", unpublish: "إخفاء", move: "نقل" } as Record<string, string>)[h.action] ?? h.action}</b> · <span dir="ltr">{h.who ?? "—"}</span> · <span dir="ltr">{h.at.slice(0, 16).replace("T", " ")}</span></span>
                  {h.canRevert && holds(me, `${e.perm}.edit`) && <form action={revertEntity.bind(null, key, Number(id), h.id)}><button className="btn ghost sm">رجّع النسخة اللي قبله</button></form>}
                </div>
                {h.changes.length > 0 && <ul style={{ margin: "6px 0 0", paddingInlineStart: 18 }}>{h.changes.map((c) => <li key={c.field}><b>{c.field}:</b> <span style={{ opacity: .7 }}>{c.from}</span> ← {c.to}</li>)}</ul>}
              </div>
            ))}
          </div>
        );
      })()}
    </>
  );
}
