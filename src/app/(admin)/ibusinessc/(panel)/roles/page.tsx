import { Info, Plus, Trash2 } from "lucide-react";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { listRoles } from "@/lib/users";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { deleteRoleAction } from "../../users-actions";

export const dynamic = "force-dynamic";
export default async function Roles({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const me = await requirePerm("roles.view");
  const { saved } = await searchParams;
  const roles = listRoles();
  return (
    <>
      <div className="pagehead"><h1>الأدوار والصلاحيات<span className="info" title="كل دور = مجموعة صلاحيات. الأدمن الأعلى فوق كل الأدوار."><Info size={18} aria-label="كل دور = مجموعة صلاحيات. الأدمن الأعلى فوق كل الأدوار." /></span></h1>
        {holds(me, "roles.create") && <a className="btn" href="/ibusinessc/roles/new"><Plus size={16} aria-hidden />دور جديد</a>}
      </div>
      {saved && <div className="msg ok" role="status">تم الحفظ.</div>}
      <div className="tablecard scroll">
        <table className="rtable">
          <thead><tr><th>الدور</th><th>عدد الصلاحيات</th><th>النوع</th><th /></tr></thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td data-label="الدور"><b>{r.name}</b></td><td data-label="عدد الصلاحيات">{r.slug === "super-admin" ? "كلها" : r.perms.length}</td><td data-label="النوع"><span className="pill">{r.is_system ? "أساسي" : "مخصص"}</span></td>
                <td className="last"><div className="acts">
                  <a className="btn edit sm" href={`/ibusinessc/roles/${r.id}`}>{holds(me, "roles.edit") && r.slug !== "super-admin" ? "تعديل" : "عرض"}</a>
                  {holds(me, "roles.delete") && !r.is_system && <ConfirmForm action={deleteRoleAction.bind(null, r.id)} label={<Trash2 size={14} aria-hidden />} title="حذف" className="btn danger icon" message={`هيتمسح الدور «${r.name}» نهائيًا (مفيش مستخدمين عليه).`} />}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
