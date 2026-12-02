import { entities, groupsDef } from "@/lib/entities";
import { requireUser } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { places } from "@/lib/admin-nav";
import { attentionFor } from "@/lib/attention";
import ContentSearch from "@/components/admin/ContentSearch";
import PlacesSearch from "@/components/admin/PlacesSearch";

export default async function Home({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  const user = await requireUser();
  const alerts = attentionFor(user);
  return (
    <>
      <h1>أهلًا بيك</h1>
      <p className="sub">من هنا بتتحكم في محتوى موقع iCafe. المنتجات والعروض والطلبات بتيجي من ibusiness.</p>
      {denied && <div className="msg err" role="alert">مفيش عندك صلاحية للصفحة دي ({denied}). اطلبها من الأدمن.</div>}
      <ContentSearch />
      <PlacesSearch places={places(user)} />
      <div className="card"><h2>محتاج انتباهك</h2>
        {alerts.length === 0 ? <p className="hint">مفيش حاجة محتاجة انتباه دلوقتي. 👌</p> : <ul style={{ margin: 0, paddingInlineStart: 18 }}>{alerts.map((a) => <li key={a.text}><span className={`pill ${a.level === "info" ? "" : a.level === "bad" ? "bad" : "warn"}`}>{a.level === "bad" ? "مهم" : a.level === "warn" ? "تنبيه" : "معلومة"}</span> <a href={a.href}>{a.text}</a></li>)}</ul>}
      </div>
      <div className="grid">
        {entities.filter((e) => holds(user, `${e.perm}.view`)).map((e) => <a key={e.key} className="tile" href={`/ibusinessc/e/${e.key}`}><b>{e.plural}</b><span>إضافة وتعديل وإخفاء وترتيب</span></a>)}
        {holds(user, "texts.edit") && groupsDef.map((g) => <a key={g.key} className="tile" href={`/ibusinessc/settings/${g.key}`}><b>{g.label}</b><span>نصوص وصور</span></a>)}
        {holds(user, "ibusiness.view") && <a className="tile" href="/ibusinessc/store"><b>المنتجات والعروض</b><span>المزامنة مع ibusiness</span></a>}
      </div>
    </>
  );
}
