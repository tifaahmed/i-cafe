import CartView from "./CartView";
import { uiText } from "@/lib/ui-text";
export default function Cart() {
  return (
    <div className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}>
      <h1>{uiText("cart.title")}</h1>
      <CartView />
    </div>
  );
}
