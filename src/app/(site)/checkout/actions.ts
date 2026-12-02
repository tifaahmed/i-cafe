"use server";
import { headers } from "next/headers";
import { ib } from "@/lib/ibusiness";
import { currentCustomer } from "@/lib/customer";
import { uiText } from "@/lib/ui-text";

type Item = { slug: string; quantity: number };
const clean = (items: Item[]) => items.filter((i) => i && typeof i.slug === "string" && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity < 100).slice(0, 50).map((i) => ({ slug: i.slug.slice(0, 190), quantity: i.quantity }));

/** Delivery and goods total as ibusiness computes them (nothing the browser sends decides a price). */
export async function quote(items: Item[], governorate: string, card = "") {
  const r = await ib<{ data: { goods_total: number; delivery_total: number } }>("/orders/quote", { method: "POST", body: { items: clean(items), customer_governorate: governorate || null, membership_number: card.trim().slice(0, 64) || null } });
  return r.ok ? { ok: true as const, goods: r.json.data.goods_total, delivery: r.json.data.delivery_total } : { ok: false as const, message: r.json.message ?? uiText("checkout.quote_failed") };
}

/** Asks ibusiness whether a Deilar card number is current (yes/no + expiry only). */
export async function checkCard(number: string) {
  const n = number.trim().slice(0, 64);
  if (n.length < 3) return { ok: false as const, message: uiText("checkout.card_enter_number") };
  const r = await ib<{ data: { valid: boolean; expires_at: string | null } }>("/memberships/check", { method: "POST", body: { membership_number: n } });
  if (!r.ok) return { ok: false as const, message: r.status === 429 ? uiText("checkout.card_too_many") : r.json.message ?? uiText("checkout.card_check_failed") };
  return { ok: true as const, valid: r.json.data.valid, expires: r.json.data.expires_at };
}

export type PlaceState = { ok: boolean; code?: string; message?: string; errors?: Record<string, string> };

export async function placeOrder(items: Item[], _prev: PlaceState, form: FormData): Promise<PlaceState> {
  const f = (k: string) => String(form.get(k) ?? "").trim();
  const errors: Record<string, string> = {};
  if (f("name").length < 3) errors.name = uiText("checkout.err_name");
  if (!/^(\+?20|0)?1[0125]\d{8}$/.test(f("phone").replace(/[\s-]/g, ""))) errors.phone = uiText("account.phone_invalid");
  if (!f("governorate")) errors.governorate = uiText("checkout.err_governorate");
  if (f("address").length < 8) errors.address = uiText("checkout.err_address");
  if (f("email") && !/^\S+@\S+\.\S+$/.test(f("email"))) errors.email = uiText("checkout.err_email");
  const list = clean(items);
  if (!list.length) return { ok: false, message: uiText("cart.empty") };
  if (Object.keys(errors).length) return { ok: false, errors };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim().slice(0, 45) || undefined; // the buyer's own address, not ours
  const me = await currentCustomer(); // signed in → the order is theirs; otherwise ibusiness opens/reuses the account of the phone
  const r = await ib<{ order: { order_code: string } }>("/orders", {
    method: "POST",
    token: me && !me.mustSetPassword ? me.token : undefined,
    body: {
      customer_full_name: f("name"), customer_phone: f("phone"), customer_address: f("address"),
      customer_email: f("email") || undefined, customer_governorate: f("governorate") || undefined, customer_city: f("city") || undefined,
      notes: f("notes") || undefined, membership_number: f("card") || undefined, payment_type: "cod", items: list, source: "icafe", account_from_phone: !(me && !me.mustSetPassword),
      ip_address: ip, user_agent: (h.get("user-agent") ?? "").slice(0, 1000),
    },
  });
  if (r.ok && r.json.order?.order_code) return { ok: true, code: r.json.order.order_code };
  const first = r.json.errors ? Object.values(r.json.errors)[0]?.[0] : undefined;
  return { ok: false, message: first ?? r.json.message ?? uiText("checkout.send_failed") };
}
