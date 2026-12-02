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
      <h1>رسائل النماذج</h1>
      <p className="sub">اشتراكات النشرة ورسائل «اتصل بنا» من الموقع. المحتوى نص عادي بس.</p>
      <form method="get" className="row" style={{ marginBottom: 12 }}>
        <select name="kind" defaultValue={sp.kind ?? ""} aria-label="النوع" style={{ maxWidth: 160 }}><option value="">كل الأنواع</option>{Object.entries(KIND).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <select name="status" defaultValue={sp.status ?? ""} aria-label="الحالة" style={{ maxWidth: 160 }}><option value="">كل الحالات</option>{Object.entries(ST).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="ابحث" aria-label="بحث" style={{ maxWidth: 240 }} />
        <label className="hint"><input type="checkbox" name="trash" value="1" defaultChecked={sp.trash === "1"} /> السلة</label>
        <button className="btn">تطبيق</button>
      </form>
      <div className="card" style={{ overflowX: "auto" }}><table><thead><tr><th>النوع</th><th>الاسم</th><th>البريد</th><th>الموبايل</th><th>الرسالة</th><th>الحالة</th><th>الوقت</th><th /></tr></thead><tbody>
        {rows.map((m) => (
          <tr key={m.id} className={m.status === "done" ? "off" : ""}>
            <td>{KIND[m.kind] ?? m.kind}</td><td>{m.name}</td><td dir="ltr" style={{ textAlign: "right" }}>{m.email}</td><td dir="ltr" style={{ textAlign: "right" }}>{m.phone}</td>
            <td style={{ maxWidth: 360, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{m.message}</td><td><span className={`pill ${m.status === "new" ? "warn" : "ok"}`}>{ST[m.status] ?? m.status}</span></td><td>{fmtDateTime(m.created_at)}</td>
            <td><div className="row">
              {canEdit && !m.deleted_at && m.status !== "read" && <form action={messageStatusAction.bind(null, m.id, "read")}><button className="btn ghost sm">اتقرت</button></form>}
              {canEdit && !m.deleted_at && m.status !== "done" && <form action={messageStatusAction.bind(null, m.id, "done")}><button className="btn ghost sm">اتعالجت</button></form>}
              {canEdit && !m.deleted_at && <form action={messageTrashAction.bind(null, m.id, true)}><button className="btn danger sm">للسلة</button></form>}
              {canEdit && m.deleted_at && <form action={messageTrashAction.bind(null, m.id, false)}><button className="btn sm">استرجاع</button></form>}
              {canDel && m.deleted_at && <ConfirmForm action={messageDeleteAction.bind(null, m.id)} label="حذف نهائي" message="هتتمسح الرسالة دي نهائيًا." />}
            </div></td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan={8}>مفيش رسائل.</td></tr>}
      </tbody></table></div>
    </>
  );
}
