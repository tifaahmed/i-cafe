import { requireUser } from "@/lib/auth";
import PasswordForm from "@/components/admin/PasswordForm";

export const dynamic = "force-dynamic";
export default async function Me() {
  const u = await requireUser();
  return (
    <>
      <h1>حسابي</h1>
      <p className="sub"><span dir="ltr">{u.username}</span> · {u.name} · {u.isSuper ? "أدمن أعلى" : u.roles.join("، ")}</p>
      <div className="card" style={{ maxWidth: 520 }}><h2>تغيير كلمة المرور</h2><PasswordForm /></div>
    </>
  );
}
