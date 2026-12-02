"use server";
import { headers } from "next/headers";
import { saveMessage } from "@/lib/site-extras";

type S = { ok?: boolean; error?: string } | undefined;
async function ip() { return ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim(); }
export async function sendContact(_p: S, f: FormData): Promise<S> {
  if (String(f.get("website") ?? "")) return { ok: true }; // honeypot: bots fill it, people never see it
  return saveMessage("contact", { name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), phone: String(f.get("phone") ?? ""), message: String(f.get("message") ?? "") }, await ip());
}
export async function subscribe(_p: S, f: FormData): Promise<S> {
  if (String(f.get("website") ?? "")) return { ok: true };
  return saveMessage("newsletter", { email: String(f.get("email") ?? "") }, await ip());
}
