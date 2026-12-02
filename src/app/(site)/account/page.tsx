import { ib } from "@/lib/ibusiness";
import { currentCustomer } from "@/lib/customer";
import { uiText } from "@/lib/ui-text";
import { money } from "@/data/products";
import LoginFlow from "./LoginFlow";
import SetPassword from "./SetPassword";
import { logout } from "./actions";

export const dynamic = "force-dynamic";
export const generateMetadata = async () => ({ title: uiText("account.page_title"), robots: { index: false } });

type O = { order_code: string; placed_at: string; total_amount: number; source: string | null; payment_status: { label: string }; delivery_status: { label: string; value: string }; products?: { quantity: number }[] };
const wrap = { paddingTop: 120, paddingBottom: 60, maxWidth: 900 } as const;

export default async function Account() {
  const c = await currentCustomer();
  if (!c) return <div className="ic-wrap" style={wrap}><h1>{uiText("account.login_title")}</h1><LoginFlow /></div>;

  if (c.mustSetPassword) {
    return (
      <div className="ic-wrap" style={wrap}>
        <h1>{uiText("account.choose_password_title")}</h1>
        <p>{uiText("account.choose_password_text")}</p>
        <SetPassword mandatory />
      </div>
    );
  }

  const r = await ib<{ data: O[] }>("/orders?kind=products", { token: c.token, v1: true });
  const unauthorized = r.status === 401;
  const orders = r.ok ? r.json.data : [];
  return (
    <div className="ic-wrap" style={wrap}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1em", flexWrap: "wrap" }}>
        <div><h1 style={{ margin: 0 }}>{uiText("account.heading")}</h1><p dir="ltr" style={{ margin: ".3em 0", textAlign: "right" }}>{c.name ? `${c.name} · ` : ""}{c.phone}</p></div>
        <form action={logout}><button style={{ padding: ".6em 1.2em", borderRadius: 10, border: "1px solid #8a4b2a", background: "none", cursor: "pointer", font: "inherit" }}>{uiText("account.logout")}</button></form>
      </div>

      <h2 style={{ marginTop: "1.6em" }}>{uiText("account.orders_heading")}</h2>
      {unauthorized && <p role="alert">{uiText("account.session_expired")} <a href="/account">{uiText("account.login_again")}</a>.</p>}
      {!unauthorized && !r.ok && <p role="alert" style={{ color: "#b3261e" }}>{uiText("account.orders_load_failed")}</p>}
      {r.ok && orders.length === 0 && <p>{uiText("account.no_orders")} <a href="/collections/all">{uiText("account.start_shopping")}</a></p>}
      <div style={{ display: "grid", gap: ".8em" }}>
        {orders.map((o) => (
          <a key={o.order_code} href={`/order/${o.order_code}`} style={{ display: "grid", gap: ".3em", padding: "1em 1.2em", border: "1px solid #eadfd2", borderRadius: 16, background: "#fff", color: "inherit", textDecoration: "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1em", flexWrap: "wrap" }}>
              <b dir="ltr">{o.order_code}</b>
              <span>{new Date(o.placed_at).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" })}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1em", flexWrap: "wrap" }}>
              <span>{o.delivery_status.label} · {o.payment_status.label}</span>
              <b>{money(Number(o.total_amount))}</b>
            </div>
          </a>
        ))}
      </div>

      <h2 style={{ marginTop: "2em" }}>{uiText("account.change_password_heading")}</h2>
      <SetPassword mandatory={false} />
    </div>
  );
}
