import { requireUser } from "@/lib/auth";
import { getOtpPolicy } from "@/lib/sync";
import { runSync } from "../../actions";

export const dynamic = "force-dynamic";
const dt = (s?: string | null) => (s ? s.slice(0, 16).replace("T", " ") : "—");

export default async function Otp() {
  const user = await requireUser();
  if (user.role !== "super") return <><h1>إعدادات الـ OTP</h1><div className="msg err">الصفحة دي للأدمن الأعلى بس.</div></>;
  const p = getOtpPolicy();
  const adminUrl = (process.env.ICAFE_API_URL ?? "").replace(/\/api\/v1\/partner$/, "") + "/admin/setting";
  const masterExpired = !!p?.master.enabled && !p.master.active;
  const risky = !!p && (!p.delivers_by_sms || p.master.active || p.members_with_fixed_code > 0);

  return (
    <>
      <h1>إعدادات الـ OTP (من ibusiness)</h1>
      <p className="sub">نسخة للقراءة بس من سياسة تسجيل دخول العملاء بالتليفون. الإرسال والتحقق بيحصلوا في ibusiness، والتعديل بيتم هناك. مفيش أي كود (ثابت أو رئيسي أو خاص) بيتنقل لهنا، بس هل هو مفعّل وطوله وانتهاؤه.</p>

      {risky && <div className="msg err" role="alert">⚠ فيه استثناء شغال: {!p!.delivers_by_sms && "الرسائل مقفولة (الدخول بالكود الثابت). "}{p!.master.active && "كود رئيسي مفعّل. "}{p!.members_with_fixed_code > 0 && `${p!.members_with_fixed_code} عميل عنده كود خاص. `}ده بيسمح بالدخول من غير رسالة حقيقية.</div>}

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>السياسة الحالية</h2>
          <form action={runSync.bind(null, "otp")}><button className="btn">تحديث من ibusiness</button></form>
        </div>
        {!p ? <p className="hint">لسه ما اتسحبتش. اضغط «تحديث من ibusiness».</p> : (
          <table><tbody>
            <tr><td>إرسال الكود برسالة (الإعداد)</td><td><span className={`pill ${p.sms_enabled_setting ? "ok" : "warn"}`}>{p.sms_enabled_setting ? "مفعّل" : "مقفول"}</span></td></tr>
            <tr><td>مزوّد الـ SMS مضبوط في ibusiness</td><td><span className={`pill ${p.sms_gateway_configured ? "ok" : "bad"}`}>{p.sms_gateway_configured ? "نعم" : "لا"}</span></td></tr>
            <tr><td>الحالة الفعلية</td><td><span className={`pill ${p.delivers_by_sms ? "ok" : "warn"}`}>{p.delivers_by_sms ? "بيبعت رسائل حقيقية" : "من غير رسائل — كود ثابت"}</span></td></tr>
            <tr><td>الكود الثابت العام (لما الرسائل مقفولة)</td><td>{p.fixed_code_set ? `موجود (${p.fixed_code_length} أرقام)` : "غير موجود"}</td></tr>
            <tr><td>طول الكود</td><td>{p.code_length} أرقام</td></tr>
            <tr><td>صلاحية الكود</td><td>{p.ttl_minutes} دقيقة</td></tr>
            <tr><td>نص الرسالة</td><td dir="ltr" style={{ textAlign: "right" }}>{p.message_template}</td></tr>
            <tr><td>الكود الرئيسي</td><td>{p.master.enabled ? <span className={`pill ${p.master.active ? "bad" : "warn"}`}>{p.master.active ? "شغال" : masterExpired ? "منتهي" : "مفعّل"}</span> : <span className="pill ok">مقفول</span>}{p.master.length ? ` (${p.master.length} أرقام)` : ""}{p.master.expires_at ? ` · ينتهي ${dt(p.master.expires_at)}` : ""}</td></tr>
            <tr><td>عملاء عندهم كود خاص شغال</td><td>{p.members_with_fixed_code}</td></tr>
            <tr><td>آخر سحب</td><td>{dt(p.fetched_at)}</td></tr>
          </tbody></table>
        )}
      </div>

      <div className="card">
        <h2>التعديل</h2>
        <p className="hint">سياسة الدخول دي بتأثر على موقع ديلار والتطبيق كمان، فبتتعدّل من ibusiness بس (للأدمن الأعلى، ومسجّلة هناك).</p>
        {adminUrl.startsWith("http") && <a className="btn ghost" href={adminUrl} target="_blank" rel="noreferrer">افتح إعدادات ibusiness</a>}
      </div>
    </>
  );
}
