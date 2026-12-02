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
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div><h1>الأدوار والصلاحيات</h1><p className="sub">كل دور = مجموعة صلاحيات (قسم × عملية). الأدمن الأعلى فوق كل الأدوار.</p></div>
        {holds(me, "roles.create") && <a className="btn" href="/ibusinessc/roles/new">+ دور جديد</a>}
      </div>
      {saved && <div className="msg ok" role="status">تم الحفظ.</div>}
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>الدور</th><th>عدد الصلاحيات</th><th>النوع</th><th /></tr></thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td><td>{r.slug === "super-admin" ? "كلها" : r.perms.length}</td><td><span className="pill">{r.is_system ? "أساسي" : "مخصص"}</span></td>
                <td><div className="row">
                  <a className="btn ghost sm" href={`/ibusinessc/roles/${r.id}`}>{holds(me, "roles.edit") && r.slug !== "super-admin" ? "تعديل" : "عرض"}</a>
                  {holds(me, "roles.delete") && !r.is_system && <ConfirmForm action={deleteRoleAction.bind(null, r.id)} label="حذف" message={`هيتمسح الدور «${r.name}» نهائيًا (مفيش مستخدمين عليه).`} />}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
