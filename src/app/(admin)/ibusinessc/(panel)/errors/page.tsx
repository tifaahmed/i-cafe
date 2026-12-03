import { Check, Info, RotateCcw, Trash2 } from "lucide-react";
import FilterCard from "@/components/admin/FilterCard";
import { fmtDateTime } from "@/lib/datetime";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { listProblems } from "@/lib/errors";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { deleteErrorAction, deleteSolvedAction, resolveAction } from "../../errors-actions";

export const dynamic = "force-dynamic";
const srcLabel: Record<string, string> = { server: "السيرفر", browser: "المتصفح", action: "عملية حفظ" };

export default async function Errors({ searchParams }: { searchParams: Promise<{ show?: string; q?: string }> }) {
  const me = await requirePerm("errors.view");
  const { show = "open", q } = await searchParams;
  const rows = listProblems({ resolved: show === "all" ? undefined : show === "solved", q: q?.trim() || undefined });
  const canEdit = holds(me, "errors.edit"), canDelete = holds(me, "errors.delete");
  return (
    <>
      <div className="pagehead"><h1>سجل الأخطاء<span className="info" title="كل مشكلة في سطر بعدد تكرارها. لو رجعت بعد الحل بتتفتح لوحدها. اللي ما اتكررش 14 يوم بيتمسح."><Info size={18} aria-label="كل مشكلة في سطر بعدد تكرارها. لو رجعت بعد الحل بتتفتح لوحدها. اللي ما اتكررش 14 يوم بيتمسح." /></span></h1>
        {canDelete && <ConfirmForm action={deleteSolvedAction} label="احذف المحلول" message="هتتمسح كل المشاكل اللي اتعلّمت «تم الحل» نهائيًا. مفيش رجوع." className="btn danger" />}
      </div>
      <FilterCard id="filters" base="/ibusinessc/errors" total={rows.length} active={(q ? 1 : 0) + (show !== "open" ? 1 : 0)}>
        <label>الحالة<select name="show" defaultValue={show}><option value="open">محتاجة حل</option><option value="solved">اتحلّت</option><option value="all">الكل</option></select></label>
        <label>بحث<input type="search" name="q" defaultValue={q ?? ""} placeholder="ابحث في نص المشكلة" /></label>
      </FilterCard>
      <div className="tablecard scroll">
        <table className="rtable">
          <thead><tr><th>المشكلة</th><th>المصدر</th><th>المرات</th><th>أول مرة</th><th>آخر مرة</th><th>الحالة</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={r.resolved ? "off" : ""}>
                <td data-label="المشكلة" style={{ maxWidth: 520 }}><details><summary style={{ cursor: "pointer", overflowWrap: "anywhere" }}>{r.message}</summary>{r.url && <p dir="ltr" className="hint">{r.url}</p>}{r.detail && <pre dir="ltr" style={{ whiteSpace: "pre-wrap", fontSize: 12, overflowWrap: "anywhere" }}>{r.detail}</pre>}</details></td>
                <td data-label="المصدر">{srcLabel[r.source] ?? r.source}</td><td data-label="المرات">{r.count}</td><td data-label="أول مرة" className="date">{fmtDateTime(r.first_at)}</td><td data-label="آخر مرة" className="date">{fmtDateTime(r.last_at)}</td>
                <td data-label="الحالة"><span className={`pill ${r.resolved ? "ok" : "bad"}`}>{r.resolved ? "اتحلّت" : "مفتوحة"}</span></td>
                <td className="last"><div className="acts">
                  {canEdit && <form action={resolveAction.bind(null, r.id, !r.resolved)}><button className="btn view icon" title={r.resolved ? "إعادة فتح" : "تم الحل"} aria-label={r.resolved ? "إعادة فتح" : "تم الحل"}>{r.resolved ? <RotateCcw size={14} aria-hidden /> : <Check size={14} aria-hidden />}</button></form>}
                  {canDelete && <ConfirmForm action={deleteErrorAction.bind(null, r.id)} label={<Trash2 size={14} aria-hidden />} title="حذف" className="btn danger icon" message="هيتمسح السطر ده نهائيًا من سجل الأخطاء." />}
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7}>مفيش مشاكل هنا. 👌</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
