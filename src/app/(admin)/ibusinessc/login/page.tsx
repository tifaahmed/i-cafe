import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export default async function LoginPage() {
  if (await currentUser()) redirect("/ibusinessc");
  return (
    <div className="login">
      <div className="card">
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>iCafe — لوحة التحكم</h1>
        <p className="sub">سجّل الدخول لإدارة محتوى الموقع.</p>
        <LoginForm />
      </div>
    </div>
  );
}
