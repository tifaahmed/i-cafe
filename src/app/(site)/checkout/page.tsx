import CheckoutForm from "./CheckoutForm";
import { currentCustomer } from "@/lib/customer";
import { uiText } from "@/lib/ui-text";

export const generateMetadata = async () => ({ title: uiText("checkout.page_title") });

// Governorates for the address picker: ibusiness publishes the list; it changes rarely, so keep it a day.
async function governorates(): Promise<string[]> {
  const base = (process.env.ICAFE_API_URL ?? "").replace(/\/partner$/, "");
  try {
    const r = await fetch(`${base}/locations`, { headers: { Accept: "application/json", "Accept-Language": "ar" }, next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000) });
    const j = await r.json();
    return (j.governorates ?? []).map((g: { name: string }) => g.name);
  } catch { return []; }
}

export default async function Checkout() {
  return (
    <div className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}>
      <h1>{uiText("checkout.heading")}</h1>
      <CheckoutForm governorates={await governorates()} customer={await currentCustomer().then((c) => (c && !c.mustSetPassword ? { name: c.name, phone: c.phone } : null))} />
    </div>
  );
}
