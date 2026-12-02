import { notFound } from "next/navigation";
import { ib } from "@/lib/ibusiness";
import { money } from "@/data/products";

export const dynamic = "force-dynamic";
export const metadata = { title: "تم استلام طلبك | iCafe", robots: { index: false } };

type Order = { order_code: string; total_amount: number; customer_full_name: string; customer_address: string; products?: { name?: string | Record<string, string>; product_name?: string; quantity: number }[] };

export default async function OrderDone({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code;
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(code)) notFound();
  const r = await ib<{ order?: Order; data?: Order }>(`/orders/${encodeURIComponent(code)}`);
  if (r.status === 404) notFound();
  const o = r.json.order ?? r.json.data;
  return (
    <div className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}>
      <h1>تم استلام طلبك ✓</h1>
      <p>كود الطلب: <b dir="ltr">{code}</b> — احتفظ به لمتابعة الطلب.</p>
      {o ? <><p>الإجمالي: <b>{money(Number(o.total_amount))}</b> (الدفع عند الاستلام)</p><p>العنوان: {o.customer_address}</p></> : <p>مش قادرين نعرض تفاصيل الطلب دلوقتي، بس الطلب اتسجّل.</p>}
      <p>الطلب مرتبط بحسابك على رقم موبايلك — <a href="/account">ادخل على «حسابي»</a> (بكود يوصلك على الموبايل) عشان تتابع طلباتك.</p>
      <a href="/collections/all">متابعة التسوق</a>
    </div>
  );
}
