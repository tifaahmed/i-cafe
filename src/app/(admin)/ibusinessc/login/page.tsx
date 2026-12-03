import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export default async function LoginPage() {
  if (await currentUser()) redirect("/ibusinessc");
  return (
    <div className="login">
      <div className="login-brand" aria-hidden="true">iCafe</div>
      <div className="login-side">
        <div className="login-panel">
          <h1>لوحة التحكم</h1>
          <p className="hint">سجّل الدخول لإدارة محتوى الموقع.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
