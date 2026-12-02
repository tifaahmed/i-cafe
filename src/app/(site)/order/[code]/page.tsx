import { notFound } from "next/navigation";
import { ib } from "@/lib/ibusiness";
import { uiText } from "@/lib/ui-text";
import { money } from "@/data/products";

export const dynamic = "force-dynamic";
export const generateMetadata = async () => ({ title: uiText("order.page_title"), robots: { index: false } });

type Order = { order_code: string; total_amount: number; customer_full_name: string; customer_address: string; products?: { name?: string | Record<string, string>; product_name?: string; quantity: number }[] };

export default async function OrderDone({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code;
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(code)) notFound();
  const r = await ib<{ order?: Order; data?: Order }>(`/orders/${encodeURIComponent(code)}`);
  if (r.status === 404) notFound();
  const o = r.json.order ?? r.json.data;
  return (
    <div className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}>
      <h1>{uiText("order.received")}</h1>
      <p>{uiText("order.code_label")} <b dir="ltr">{code}</b> {uiText("order.keep_code")}</p>
      {o ? <><p>{uiText("order.total")} <b>{money(Number(o.total_amount))}</b> {uiText("order.cod")}</p><p>{uiText("order.address")} {o.customer_address}</p></> : <p>{uiText("order.details_unavailable")}</p>}
      <p>{uiText("order.linked_before")} <a href="/account">{uiText("order.linked_link")}</a> {uiText("order.linked_after")}</p>
      <a href="/collections/all">{uiText("order.continue_shopping")}</a>
    </div>
  );
}
