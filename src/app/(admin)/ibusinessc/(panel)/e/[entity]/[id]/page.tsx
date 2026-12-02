import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { entity } from "@/lib/entities";
import { getRow, listRows } from "@/lib/crud";
import EntityForm from "@/components/admin/EntityForm";
import { saveEntity } from "../../../../actions";

export default async function EntityEdit({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ location?: string }> }) {
  const { entity: key, id } = await params;
  const e = entity(key);
  if (!e) notFound();
  const isNew = id === "new";
  await requirePerm(`${e.perm}.${isNew ? "create" : "edit"}`);
  const row = isNew ? undefined : getRow(e, Number(id));
  if (!isNew && !row) notFound();
  const parents = e.key === "nav" ? listRows(e).filter((r) => !r.parent_id && r.id !== row?.id).map((r) => ({ id: Number(r.id), label: String(r.label) })) : undefined;
  const values = row ?? Object.fromEntries(e.fields.map((f) => [f.name, f.type === "select" ? f.options?.[0]?.[0] ?? "" : ""]));
  return (
    <>
      <h1>{isNew ? `إضافة ${e.label}` : `تعديل ${e.label}`}</h1>
      <p className="sub"><a href={`/ibusinessc/e/${key}`}>← {e.plural}</a></p>
      <div className="card" style={{ maxWidth: 720 }}>
        {row?.deleted_at ? <div className="msg err">السجل ده في سلة المحذوفات — استرجعه الأول من «سلة المحذوفات».</div> : (
          <EntityForm
            action={saveEntity.bind(null, key, isNew ? null : Number(id))}
            fields={e.fields} values={values as Record<string, string | number | null>} parents={parents}
            published={row ? !!row.published : true} sort={row ? Number(row.sort) : null} backHref={`/ibusinessc/e/${key}`}
          />
        )}
      </div>
    </>
  );
}
