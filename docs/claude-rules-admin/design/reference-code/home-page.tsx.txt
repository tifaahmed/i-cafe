import { requireUser } from "@/lib/auth";
import { menu } from "@/lib/admin-menu";
import { GUIDES } from "@/lib/admin-guides";
import AdminIcon from "@/components/admin/AdminIcon";
import { places } from "@/lib/admin-nav";
import { attentionFor } from "@/lib/attention";
import ContentSearch from "@/components/admin/ContentSearch";
import PlacesSearch from "@/components/admin/PlacesSearch";

export default async function Home({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  const user = await requireUser();
  const alerts = attentionFor(user);
  const groups = menu(user);
  return (
    <>
      <div className="pagehead"><h1>لوحة التحكم</h1></div>
      {denied && <div className="msg err" role="alert">مفيش عندك صلاحية للصفحة دي ({denied}). اطلبها من الأدمن.</div>}
      <section className="card"><h2>محتاج انتباهك</h2>
        {alerts.length === 0 ? <p className="hint">مفيش حاجة محتاجة انتباه دلوقتي.</p> : <div className="row">{alerts.map((a) => <a key={a.text} className="btn ghost" href={a.href}><span className={`pill ${a.level === "info" ? "" : a.level === "bad" ? "bad" : "warn"}`}>{a.level === "bad" ? "مهم" : a.level === "warn" ? "تنبيه" : "معلومة"}</span>{a.text}</a>)}</div>}
      </section>
      <ContentSearch />
      <PlacesSearch places={places(user)} />
      <div className="grid">
        {groups.map((g) => (
          <section key={g.id} className="card group">
            <header><span className="tile-icon"><AdminIcon name={g.icon} color={g.color} size={20} /></span><div><h2>{g.title}</h2><p className="hint">{g.items.length} صفحة</p></div></header>
            <div className="row">{g.items.map((i) => <a key={i.href} className="btn ghost sm" href={i.href}><AdminIcon name={i.icon} color={i.color} size={14} />{i.title}</a>)}</div>
          </section>
        ))}
      </div>
      {groups.some((g) => GUIDES[g.id]) && <section className="card guides"><h2>إزاي أعمل…؟</h2>
        {groups.flatMap((g) => GUIDES[g.id] ?? []).map((x) => <details key={x.title}><summary>{x.title}</summary><ol>{x.steps.map((t) => <li key={t}>{t}</li>)}</ol></details>)}
      </section>}
    </>
  );
}
