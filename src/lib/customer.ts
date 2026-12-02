import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

// The customer's session: ibusiness issues the token; we keep it only in a signed httpOnly cookie.
export type Customer = { token: string; name: string; phone: string; mustSetPassword: boolean };
const COOKIE = "ic_cust";
const DAYS = 30;

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET is not set");
  return s;
};
const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("base64url");

export async function startCustomer(c: Customer) {
  const body = Buffer.from(JSON.stringify(c)).toString("base64url");
  (await cookies()).set(COOKIE, `${body}.${sign(body)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400 });
}
export async function endCustomer() {
  (await cookies()).delete({ name: COOKIE, path: "/" });
}
export async function currentCustomer(): Promise<Customer | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [body, sig] = v.split(".");
  if (!body || !sig) return null;
  const good = Buffer.from(sign(body)), given = Buffer.from(sig);
  if (good.length !== given.length || !crypto.timingSafeEqual(good, given)) return null;
  try { return JSON.parse(Buffer.from(body, "base64url").toString()) as Customer; } catch { return null; }
}
