"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit, db } from "@/lib/db";
import { bootstrapAdmin, endSession, noteFailure, requireUser, startSession, tooManyAttempts, verifyPassword } from "@/lib/auth";
import { move, restoreRow, saveGroup, saveRow, setPublished, trashRow } from "@/lib/crud";
import { entity } from "@/lib/entities";
import { syncExternal } from "@/lib/sync";

const publish = () => revalidatePath("/", "layout"); // the public site regenerates on its next visit

export async function login(_prev: { error?: string } | undefined, form: FormData) {
  bootstrapAdmin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const pw = String(form.get("password") ?? "");
  if (tooManyAttempts(email)) return { error: "محاولات كتير. استنى دقيقة وجرّب تاني." };
  const u = db().prepare("SELECT id, password_hash FROM admin_users WHERE email = ? AND disabled_at IS NULL").get(email) as { id: number; password_hash: string } | undefined;
  if (!u || !verifyPassword(pw, u.password_hash)) {
    noteFailure(email);
    return { error: "البريد أو كلمة المرور غير صحيحة." };
  }
  await startSession(u.id);
  audit(u.id, "login", "admin_users", u.id);
  redirect("/ibusinessc");
}
export async function logout() {
  await endSession();
  redirect("/ibusinessc/login");
}

export async function saveEntity(key: string, id: number | null, _prev: { error?: string } | undefined, form: FormData) {
  const user = await requireUser();
  const e = entity(key);
  if (!e) return { error: "نوع غير معروف." };
  const r = await saveRow(e, id, form, user.id);
  if (!r.ok) return { error: r.error };
  publish();
  redirect(`/ibusinessc/e/${key}?saved=1`);
}
export async function trashEntity(key: string, id: number) {
  const user = await requireUser();
  const e = entity(key);
  if (!e) return;
  trashRow(e, id, user.id);
  publish();
  revalidatePath(`/ibusinessc/e/${key}`);
}
export async function restoreEntity(key: string, id: number) {
  const user = await requireUser();
  const e = entity(key);
  if (!e) return;
  restoreRow(e, id, user.id);
  publish();
  revalidatePath("/ibusinessc/trash");
}
export async function togglePublished(key: string, id: number, on: boolean) {
  const user = await requireUser();
  const e = entity(key);
  if (!e) return;
  setPublished(e, id, on, user.id);
  publish();
  revalidatePath(`/ibusinessc/e/${key}`);
}
export async function moveEntity(key: string, id: number, dir: -1 | 1) {
  const user = await requireUser();
  const e = entity(key);
  if (!e) return;
  move(e, id, dir, user.id);
  publish();
  revalidatePath(`/ibusinessc/e/${key}`);
}
export async function saveGroupAction(key: string, _prev: { error?: string; ok?: boolean } | undefined, form: FormData) {
  const user = await requireUser();
  const values: Record<string, string> = {};
  const { groupsDef } = await import("@/lib/entities");
  const g = groupsDef.find((x) => x.key === key);
  if (!g) return { error: "مجموعة غير معروفة." };
  const { saveUpload } = await import("@/lib/crud");
  for (const f of g.fields) {
    if (f.type === "image") {
      const file = form.get(`${f.name}__file`);
      if (file instanceof File && file.size > 0) {
        try { values[f.name] = await saveUpload(file); } catch (err) { return { error: `${f.label}: ${(err as Error).message}` }; }
        continue;
      }
    }
    values[f.name] = String(form.get(f.name) ?? "").trim();
  }
  try { saveGroup(key, values, user.id); } catch (err) { return { error: (err as Error).message }; }
  publish();
  return { ok: true };
}
export async function runSync(kind: "products" | "offers" | "categories" | "otp" | "all") {
  const user = await requireUser();
  await syncExternal(kind, "button");
  audit(user.id, "sync", "external", kind);
  publish();
  revalidatePath("/ibusinessc/store");
}
