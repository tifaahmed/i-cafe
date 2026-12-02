"use server";
import { redirect } from "next/navigation";
import { ib } from "@/lib/ibusiness";
import { uiText } from "@/lib/ui-text";
import { currentCustomer, endCustomer, startCustomer } from "@/lib/customer";

const normPhone = (p: string) => p.replace(/[\s\-()]/g, "").replace(/^\+?20/, "0").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
const validPhone = (p: string) => /^01[0125]\d{8}$/.test(p);
const msg = (j: { message?: string }, d: string) => j.message ?? d;

export type PhoneInfo = { ok: boolean; message?: string; registered?: boolean; hasPassword?: boolean };

/** Does this phone already have an account, and a password? (yes/no only — no names) */
export async function phoneStatus(raw: string): Promise<PhoneInfo> {
  const phone = normPhone(raw);
  if (!validPhone(phone)) return { ok: false, message: uiText("account.phone_invalid") };
  const r = await ib<{ data: { registered: boolean; has_password: boolean } }>("/auth/phone-check", { method: "POST", body: { phone } });
  return r.ok ? { ok: true, registered: r.json.data.registered, hasPassword: r.json.data.has_password } : { ok: false, message: msg(r.json, uiText("account.phone_check_failed")) };
}

export type Step = { ok: boolean; message?: string; retryAfter?: number; next?: "password" | "otp" | "set-password" | "done"; attemptsLeft?: number };

/** Phone + password sign-in. */
export async function loginPassword(rawPhone: string, password: string): Promise<Step> {
  const phone = normPhone(rawPhone);
  if (!validPhone(phone)) return { ok: false, message: uiText("account.phone_invalid") };
  const r = await ib<{ data: { token: string; user: { name: string | null; phone: string } } }>("/auth/password", { method: "POST", body: { phone, password } });
  if (!r.ok) return { ok: false, message: msg(r.json, uiText("account.password_wrong")), retryAfter: (r.json as { retry_after?: number }).retry_after, attemptsLeft: (r.json as { attempts_left?: number }).attempts_left };
  await startCustomer({ token: r.json.data.token, name: r.json.data.user.name ?? "", phone: r.json.data.user.phone ?? phone, mustSetPassword: false });
  return { ok: true, next: "done" };
}

/** Sends the one-time code (ibusiness decides how: SMS, or its admin-set fixed code). */
export async function sendCode(rawPhone: string): Promise<Step & { delivery?: string; length?: number }> {
  const phone = normPhone(rawPhone);
  if (!validPhone(phone)) return { ok: false, message: uiText("account.phone_invalid") };
  const r = await ib<{ data: { delivery: string; code_length: number; resend_after: number } }>("/auth/otp", { method: "POST", body: { phone } });
  if (!r.ok) return { ok: false, message: msg(r.json, uiText("account.code_send_failed")), retryAfter: (r.json as { retry_after?: number }).retry_after };
  return { ok: true, next: "otp", delivery: r.json.data.delivery, length: r.json.data.code_length, retryAfter: r.json.data.resend_after };
}

/**
 * Verifies the code and signs in. A phone with no password yet — or one that came through "forgot my password" —
 * must choose a password straight away (the cookie says so, and the account page enforces it).
 */
export async function verifyCode(rawPhone: string, code: string, forgot: boolean): Promise<Step> {
  const phone = normPhone(rawPhone);
  if (!validPhone(phone)) return { ok: false, message: uiText("account.phone_invalid") };
  const before = await ib<{ data: { has_password: boolean } }>("/auth/phone-check", { method: "POST", body: { phone } });
  const had = before.ok ? before.json.data.has_password : false;
  const r = await ib<{ data: { token: string; user: { name: string | null; phone: string } } }>("/auth/otp/verify", { method: "POST", body: { phone, code: code.trim() } });
  if (!r.ok) return { ok: false, message: msg(r.json, uiText("account.code_wrong")), attemptsLeft: (r.json as { attempts_left?: number }).attempts_left };
  const must = forgot || !had;
  await startCustomer({ token: r.json.data.token, name: r.json.data.user.name ?? "", phone: r.json.data.user.phone ?? phone, mustSetPassword: must });
  return { ok: true, next: must ? "set-password" : "done" };
}

/** Mandatory after a first code sign-in or a reset: saves the password on the account, then lifts the lock. */
export async function savePassword(password: string, confirm: string): Promise<Step> {
  const c = await currentCustomer();
  if (!c) return { ok: false, message: uiText("account.login_first") };
  if (password.length < 8) return { ok: false, message: uiText("account.password_short") };
  if (password !== confirm) return { ok: false, message: uiText("account.password_mismatch") };
  const r = await ib<{ errors?: Record<string, string[]> }>("/profile/member-password", { method: "PUT", body: { password }, token: c.token, v1: true });
  if (!r.ok) return { ok: false, message: r.json.errors ? Object.values(r.json.errors)[0]?.[0] : msg(r.json, uiText("account.password_save_failed")) };
  await startCustomer({ ...c, mustSetPassword: false });
  return { ok: true, next: "done" };
}

export async function logout() {
  await endCustomer();
  redirect("/account");
}
