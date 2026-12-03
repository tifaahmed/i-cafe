import { requireUser } from "@/lib/auth";
import { trashCounts } from "@/lib/crud";
import { logout } from "../actions";
import SideLink, { SideGroups } from "@/components/admin/SideLink";
import { homeItem, menu } from "@/lib/admin-menu";
import { LogOut } from "lucide-react";
import { attentionFor } from "@/lib/attention";
import Shell from "@/components/admin/Shell";
import { places } from "@/lib/admin-nav";
import { cookies } from "next/headers";
import { holds } from "@/lib/permissions";
import { openProblemCount } from "@/lib/errors";
import { newMessageCount } from "@/lib/ui-admin";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const trash = trashCounts().filter((x) => holds(user, `${x.e.perm}.view`)).reduce((n, x) => n + x.n, 0);
  const demoSecret = (process.env.SESSION_SECRET ?? "").length < 16;
  const theme = (await cookies()).get("ic_theme")?.value === "dark" ? "dark" : "light";
  const groups = menu(user, { trash, messages: holds(user, "messages.view") ? newMessageCount() : 0, errors: holds(user, "errors.view") ? openProblemCount() : 0 });
  const sidebar = (
    <aside className="side">
      <a className="brand" href="/ibusinessc">i<b>Cafe</b></a>
      <nav aria-label="القايمة الرئيسية">
        <p className="label">المنصة</p>
        <SideLink item={homeItem} />
        <SideGroups groups={groups} />
      </nav>
      <div className="who">
        <span className="txt">{user.name} · {user.username}</span>
        <form action={logout}><button aria-label="تسجيل الخروج" title="تسجيل الخروج"><LogOut size={16} aria-hidden /></button></form>
      </div>
    </aside>
  );
  return (
    <>
      {demoSecret && <div className="warnbar">⚠ SESSION_SECRET غير مضبوط بشكل آمن.</div>}
      <Shell sidebar={sidebar} places={places(user).map((p) => ({ href: p.href, title: p.title, group: p.group }))} theme={theme} canReset={user.isSuper} userName={user.name} alerts={attentionFor(user)}>{children}</Shell>
    </>
  );
}
