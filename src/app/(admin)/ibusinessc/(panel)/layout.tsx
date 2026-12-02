import { requireUser } from "@/lib/auth";
import { entities, groupsDef } from "@/lib/entities";
import { trashCounts } from "@/lib/crud";
import { logout } from "../actions";
import SideLink from "@/components/admin/SideLink";
import Shell from "@/components/admin/Shell";
import { places } from "@/lib/admin-nav";
import { cookies } from "next/headers";
import { holds } from "@/lib/permissions";
import { openProblemCount } from "@/lib/errors";
import { newMessageCount } from "@/lib/ui-admin";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const shownEntities = entities.filter((e) => holds(user, `${e.perm}.view`));
  const trash = trashCounts().filter((x) => holds(user, `${x.e.perm}.view`)).reduce((n, x) => n + x.n, 0);
  const demoSecret = (process.env.SESSION_SECRET ?? "").length < 16;
  const theme = (await cookies()).get("ic_theme")?.value === "dark" ? "dark" : "light";
  const sidebar = (
        <aside className="side">
          <div className="brand"><i>iC</i><span>iCafe<small>لوحة التحكم</small></span></div>
          <SideLink href="/ibusinessc">الرئيسية</SideLink>
          {shownEntities.length > 0 && <h2>محتوى الموقع</h2>}
          {shownEntities.map((e) => <SideLink key={e.key} href={`/ibusinessc/e/${e.key}`}>{e.plural}</SideLink>)}
          {holds(user, "uitexts.view") && <SideLink href="/ibusinessc/ui-texts">نصوص الواجهة</SideLink>}
          {holds(user, "messages.view") && <SideLink href="/ibusinessc/messages" badge={newMessageCount()}>رسائل النماذج</SideLink>}
          {holds(user, "texts.edit") && <><h2>نصوص وصور الموقع</h2>
          {groupsDef.map((g) => <SideLink key={g.key} href={`/ibusinessc/settings/${g.key}`}>{g.label}</SideLink>)}</>}
          {(holds(user, "ibusiness.view") || holds(user, "otp.view")) && <h2>المتجر (من ibusiness)</h2>}
          {holds(user, "ibusiness.view") && <><SideLink href="/ibusinessc/ib/products">المنتجات</SideLink><SideLink href="/ibusinessc/ib/categories">أقسام المنتجات</SideLink><SideLink href="/ibusinessc/ib/offers">العروض</SideLink><SideLink href="/ibusinessc/ib/orders">الطلبات</SideLink><SideLink href="/ibusinessc/store">المزامنة</SideLink></>}
          {holds(user, "otp.view") && <SideLink href="/ibusinessc/otp">إعدادات الـ OTP</SideLink>}
          <h2>النظام</h2>
          {holds(user, "users.view") && <SideLink href="/ibusinessc/users">المستخدمون</SideLink>}
          {holds(user, "roles.view") && <SideLink href="/ibusinessc/roles">الأدوار والصلاحيات</SideLink>}
          {holds(user, "trash.view") && <SideLink href="/ibusinessc/trash" badge={trash}>سلة المحذوفات</SideLink>}
          {holds(user, "audit.view") && <SideLink href="/ibusinessc/audit">سجل المراجعة</SideLink>}
          {holds(user, "errors.view") && <SideLink href="/ibusinessc/errors" badge={openProblemCount()}>سجل الأخطاء</SideLink>}
          <SideLink href="/ibusinessc/me">حسابي</SideLink>
          <div className="who">{user.name} · {user.username}</div>
          <form action={logout}><button className="btn ghost sm onnavy">تسجيل الخروج</button></form>
        </aside>
  );
  return (
    <>
      {demoSecret && <div className="warnbar">⚠ SESSION_SECRET غير مضبوط بشكل آمن.</div>}
      <Shell sidebar={sidebar} places={places(user).map((p) => ({ href: p.href, title: p.title, group: p.group }))} theme={theme} canReset={user.isSuper}>{children}</Shell>
    </>
  );
}
