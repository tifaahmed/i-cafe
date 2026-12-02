import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { displayEmail, listUsers } from "@/lib/users";
import { disableUserAction } from "../../users-actions";

export const dynamic = "force-dynamic";
const dt = (s?: string | null) => (s ? s.slice(0, 16).replace("T", " ") : "—");

export default async function Users({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const me = await requirePerm("users.view");
  const { saved } = await searchParams;
  const users = listUsers();
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div><h1>المستخدمون</h1><p className="sub">{users.length} مستخدم. كل واحد بيدخل باسم مستخدم ودور (أو أكتر).</p></div>
        {holds(me, "users.create") && <a className="btn" href="/ibusinessc/users/new">+ مستخدم جديد</a>}
      </div>
      {saved && <div className="msg ok" role="status">تم الحفظ.</div>}
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>اسم المستخدم</th><th>الاسم</th><th>البريد</th><th>الأدوار</th><th>آخر دخول</th><th>الحالة</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={u.disabled_at ? "off" : ""}>
                <td dir="ltr" style={{ textAlign: "right" }}>{u.username}</td><td>{u.name}</td><td dir="ltr" style={{ textAlign: "right" }}>{displayEmail(u.email) || "—"}</td>
                <td>{u.roles.map((r) => r.name).join("، ")}</td><td dir="ltr" style={{ textAlign: "right" }}>{dt(u.last_login_at)}</td>
                <td><span className={`pill ${u.disabled_at ? "warn" : "ok"}`}>{u.disabled_at ? "موقوف" : "شغال"}</span></td>
                <td><div className="row">
                  {holds(me, "users.edit") && <a className="btn ghost sm" href={`/ibusinessc/users/${u.id}`}>تعديل</a>}
                  {holds(me, "users.disable") && u.id !== me.id && <form action={disableUserAction.bind(null, u.id, !u.disabled_at)}><button className="btn ghost sm">{u.disabled_at ? "تشغيل" : "إيقاف"}</button></form>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
