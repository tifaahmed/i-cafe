import { Check, Eye, Info, RotateCcw, Trash2 } from "lucide-react";
import FilterCard from "@/components/admin/FilterCard";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { listMessages } from "@/lib/ui-admin";
import { fmtDateTime } from "@/lib/datetime";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { messageDeleteAction, messageStatusAction, messageTrashAction } from "../../ui-actions";

export const dynamic = "force-dynamic";
const KIND: Record<string, string> = { newsletter: "نشرة", contact: "اتصل بنا" }, ST: Record<string, string> = { new: "جديدة", read: "اتقرت", done: "اتعالجت" };
export default async function Messages({ searchParams }: { searchParams: Promise<{ kind?: string; status?: string; q?: string; trash?: string }> }) {
  const me = await requirePerm("messages.view");
  const sp = await searchParams;
  const rows = listMessages({ kind: sp.kind, status: sp.status, q: sp.q, trashed: sp.trash === "1" });
  const canEdit = holds(me, "messages.edit"), canDel = holds(me, "messages.delete");
  return (
    <>
      <div className="pagehead"><h1>رسائل النماذج<span className="info" title="اشتراكات النشرة ورسائل «اتصل بنا»."><Info size={18} aria-label="اشتراكات النشرة ورسائل اتصل بنا" /></span></h1></div>
      <FilterCard id="filters" base="/ibusinessc/messages" total={rows.length} active={[sp.kind, sp.status, sp.q, sp.trash].filter(Boolean).length}>
        <label>النوع<select name="kind" defaultValue={sp.kind ?? ""}><option value="">كل الأنواع</option>{Object.entries(KIND).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label>الحالة<select name="status" defaultValue={sp.status ?? ""}><option value="">كل الحالات</option>{Object.entries(ST).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label>بحث<input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="ابحث…" /></label>
        <label>المكان<select name="trash" defaultValue={sp.trash ?? ""}><option value="">الرسائل</option><option value="1">السلة</option></select></label>
      </FilterCard>
      <div className="tablecard scroll"><table className="rtable"><thead><tr><th>النوع</th><th>الاسم</th><th>البريد</th><th>الموبايل</th><th>الرسالة</th><th>الحالة</th><th>الوقت</th><th /></tr></thead><tbody>
        {rows.map((m) => (
          <tr key={m.id} className={m.status === "done" ? "off" : ""}>
            <td data-label="النوع">{KIND[m.kind] ?? m.kind}</td><td data-label="الاسم">{m.name}</td><td data-label="البريد">{m.email}</td><td data-label="الموبايل"><bdi dir="ltr">{m.phone}</bdi></td>
            <td data-label="الرسالة" style={{ maxWidth: 360, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{m.message}</td><td data-label="الحالة"><span className={`pill ${m.status === "new" ? "warn" : "ok"}`}>{ST[m.status] ?? m.status}</span></td><td data-label="الوقت" className="date">{fmtDateTime(m.created_at)}</td>
            <td className="last"><div className="acts">
              {canEdit && !m.deleted_at && m.status !== "read" && <form action={messageStatusAction.bind(null, m.id, "read")}><button className="btn view icon" title="اتقرت" aria-label="اتقرت"><Eye size={14} aria-hidden /></button></form>}
              {canEdit && !m.deleted_at && m.status !== "done" && <form action={messageStatusAction.bind(null, m.id, "done")}><button className="btn view icon" title="اتعالجت" aria-label="اتعالجت"><Check size={14} aria-hidden /></button></form>}
              {canEdit && !m.deleted_at && <form action={messageTrashAction.bind(null, m.id, true)}><button className="btn danger icon" title="للسلة" aria-label="للسلة"><Trash2 size={14} aria-hidden /></button></form>}
              {canEdit && m.deleted_at && <form action={messageTrashAction.bind(null, m.id, false)}><button className="btn view icon" title="استرجاع" aria-label="استرجاع"><RotateCcw size={14} aria-hidden /></button></form>}
              {canDel && m.deleted_at && <ConfirmForm action={messageDeleteAction.bind(null, m.id)} label="حذف نهائي" className="btn danger sm" message="هتتمسح الرسالة دي نهائيًا." />}
            </div></td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan={8}>مفيش رسائل.</td></tr>}
      </tbody></table></div>
    </>
  );
}
