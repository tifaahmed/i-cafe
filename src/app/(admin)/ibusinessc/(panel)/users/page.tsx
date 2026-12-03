import { Ban, Info, Pencil, Play, Plus } from "lucide-react";
import { fmtDateTime } from "@/lib/datetime";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { displayEmail, listUsers } from "@/lib/users";
import { disableUserAction } from "../../users-actions";

export const dynamic = "force-dynamic";

export default async function Users({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const me = await requirePerm("users.view");
  const { saved } = await searchParams;
  const users = listUsers();
  return (
    <>
      <div className="pagehead"><h1>المستخدمون<span className="info" title="كل واحد بيدخل باسم مستخدم ودور أو أكتر."><Info size={18} aria-label="كل واحد بيدخل باسم مستخدم ودور أو أكتر." /></span></h1>
        {holds(me, "users.create") && <a className="btn" href="/ibusinessc/users/new"><Plus size={16} aria-hidden />مستخدم جديد</a>}
      </div>
      {saved && <div className="msg ok" role="status">تم الحفظ.</div>}
      <div className="tablecard scroll">
        <table className="rtable">
          <thead><tr><th>اسم المستخدم</th><th>الاسم</th><th>البريد</th><th>الأدوار</th><th>آخر دخول</th><th>الحالة</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={u.disabled_at ? "off" : ""}>
                <td data-label="اسم المستخدم"><bdi>{u.username}</bdi></td><td data-label="الاسم">{u.name}</td><td data-label="البريد"><bdi>{displayEmail(u.email) || "—"}</bdi></td>
                <td data-label="الأدوار">{u.roles.map((r) => r.name).join("، ")}</td><td data-label="آخر دخول" className="date">{u.last_login_at ? fmtDateTime(u.last_login_at) : "—"}</td>
                <td data-label="الحالة"><span className={`pill ${u.disabled_at ? "warn" : "ok"}`}>{u.disabled_at ? "موقوف" : "شغال"}</span></td>
                <td className="last"><div className="acts">
                  {holds(me, "users.edit") && <a className="btn edit icon" href={`/ibusinessc/users/${u.id}`} title="تعديل" aria-label="تعديل"><Pencil size={14} aria-hidden /></a>}
                  {holds(me, "users.disable") && u.id !== me.id && <form action={disableUserAction.bind(null, u.id, !u.disabled_at)}><button className="btn ghost icon" title={u.disabled_at ? "تشغيل" : "إيقاف"} aria-label={u.disabled_at ? "تشغيل" : "إيقاف"}>{u.disabled_at ? <Play size={14} aria-hidden /> : <Ban size={14} aria-hidden />}</button></form>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
