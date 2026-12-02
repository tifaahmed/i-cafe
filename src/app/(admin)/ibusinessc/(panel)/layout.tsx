import { requireUser } from "@/lib/auth";
import { entities, groupsDef } from "@/lib/entities";
import { trashCounts } from "@/lib/crud";
import { logout } from "../actions";
import SideLink from "@/components/admin/SideLink";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const trash = trashCounts().reduce((n, x) => n + x.n, 0);
  const demoSecret = (process.env.SESSION_SECRET ?? "").length < 16;
  return (
    <>
      {demoSecret && <div className="warnbar">⚠ SESSION_SECRET غير مضبوط بشكل آمن.</div>}
      <div className="shell">
        <aside className="side">
          <h1>iCafe<small>ibusinessc — لوحة المحتوى</small></h1>
          <SideLink href="/ibusinessc">الرئيسية</SideLink>
          <h2>محتوى الموقع</h2>
          {entities.map((e) => <SideLink key={e.key} href={`/ibusinessc/e/${e.key}`}>{e.plural}</SideLink>)}
          <h2>نصوص وصور الموقع</h2>
          {groupsDef.map((g) => <SideLink key={g.key} href={`/ibusinessc/settings/${g.key}`}>{g.label}</SideLink>)}
          <h2>المتجر (من ibusiness)</h2>
          <SideLink href="/ibusinessc/store">المنتجات والعروض والمزامنة</SideLink>
          <h2>النظام</h2>
          <SideLink href="/ibusinessc/trash" badge={trash}>سلة المحذوفات</SideLink>
          <SideLink href="/ibusinessc/audit">سجل المراجعة</SideLink>
          <div className="who">{user.name} · {user.email}</div>
          <form action={logout}><button className="btn ghost sm" style={{ color: "#f2eadd", borderColor: "#ffffff33" }}>تسجيل الخروج</button></form>
        </aside>
        <main className="main">{children}</main>
      </div>
    </>
  );
}
