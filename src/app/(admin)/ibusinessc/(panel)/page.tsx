import { entities, groupsDef } from "@/lib/entities";
import { places } from "@/lib/admin-nav";
import ContentSearch from "@/components/admin/ContentSearch";
import PlacesSearch from "@/components/admin/PlacesSearch";

export default function Home() {
  return (
    <>
      <h1>أهلًا بيك</h1>
      <p className="sub">من هنا بتتحكم في محتوى موقع iCafe. المنتجات والعروض والطلبات بتيجي من ibusiness.</p>
      <ContentSearch />
      <PlacesSearch places={places()} />
      <div className="grid">
        {entities.map((e) => <a key={e.key} className="tile" href={`/ibusinessc/e/${e.key}`}><b>{e.plural}</b><span>إضافة وتعديل وإخفاء وترتيب</span></a>)}
        {groupsDef.map((g) => <a key={g.key} className="tile" href={`/ibusinessc/settings/${g.key}`}><b>{g.label}</b><span>نصوص وصور</span></a>)}
        <a className="tile" href="/ibusinessc/store"><b>المنتجات والعروض</b><span>المزامنة مع ibusiness</span></a>
      </div>
    </>
  );
}
