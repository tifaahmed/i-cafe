import CartView from "./CartView";
export default function Cart() {
  return (
    <div className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}>
      <h1>السلة</h1>
      <CartView />
    </div>
  );
}
