import { notFound, permanentRedirect } from "next/navigation";
import { getProducts } from "@/lib/catalog";
import { findRedirect } from "@/lib/content";
import ProductGrid from "@/components/ProductGrid";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ handle: string }> };

export default async function Collection({ params }: Props) {
  const handle = decodeURIComponent((await params).handle);
  const all = getProducts();
  if (handle !== "all") {
    const type = all.filter((p) => p.typeSlug === handle);
    if (!type.length) {
      const to = findRedirect(`/collections/${handle}`);
      if (to && to !== `/collections/${handle}`) permanentRedirect(to);
      notFound();
    }
    return <Wrap title={type[0].productType}><ProductGrid items={type} /></Wrap>;
  }
  return <Wrap title="كل المنتجات"><ProductGrid items={all} /></Wrap>;
}
const Wrap = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <main className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}><h1>{title}</h1>{children}</main>
);
