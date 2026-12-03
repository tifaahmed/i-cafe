"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit, db } from "@/lib/db";
import { bootstrapAdmin, endSession, requireSuper, noteFailure, requirePerm, startSession, tooManyAttempts, verifyPassword } from "@/lib/auth";
import { deleteForever, move, reorder, restoreRow, revertRow, saveGroup, saveRow, setPublished, trashRow } from "@/lib/crud";
import { revertValues } from "@/lib/history";
import { entity } from "@/lib/entities";
import { syncExternal } from "@/lib/sync";
import { touchLogin } from "@/lib/users";

const publish = () => revalidatePath("/", "layout"); // the public site regenerates on its next visit

export async function login(_prev: { error?: string } | undefined, form: FormData) {
  bootstrapAdmin();
  const who = String(form.get("username") ?? "").trim().toLowerCase(); // login is by username; an email still works for older accounts
  const pw = String(form.get("password") ?? "");
  if (tooManyAttempts(who)) return { error: "محاولات كتير. استنى دقيقة وجرّب تاني." };
  const u = db().prepare("SELECT id, password_hash FROM admin_users WHERE (username = ? OR email = ?) AND disabled_at IS NULL").get(who, who) as { id: number; password_hash: string } | undefined;
  if (!u || !verifyPassword(pw, u.password_hash)) {
    noteFailure(who);
    return { error: "اسم المستخدم أو كلمة المرور غير صحيحة." };
  }
  touchLogin(u.id);
  await startSession(u.id);
  audit(u.id, "login", "admin_users", u.id);
  redirect("/ibusinessc");
}
export async function resetPanel() {
  const u = await requireSuper();
  audit(u.id, "reset_panel", "admin_users", u.id);
  await endSession();
  redirect("/ibusinessc/login");
}
export async function logout() {
  await endSession();
  redirect("/ibusinessc/login");
}

export async function saveEntity(key: string, id: number | null, _prev: { error?: string } | undefined, form: FormData) {
  const e = entity(key);
  if (!e) return { error: "نوع غير معروف." };
  const user = await requirePerm(`${e.perm}.${id ? "edit" : "create"}`);
  const r = await saveRow(e, id, form, user.id);
  if (!r.ok) return { error: r.error };
  publish();
  redirect(`/ibusinessc/e/${key}?saved=1`);
}
export async function trashEntity(key: string, id: number) {
  const e = entity(key);
  if (!e) return;
  const user = await requirePerm(`${e.perm}.trash`);
  trashRow(e, id, user.id);
  publish();
  revalidatePath(`/ibusinessc/e/${key}`);
}
export async function restoreEntity(key: string, id: number) {
  const e = entity(key);
  if (!e) return;
  const user = await requirePerm(`${e.perm}.restore`);
  restoreRow(e, id, user.id);
  publish();
  revalidatePath("/ibusinessc/trash");
}
export async function togglePublished(key: string, id: number, on: boolean) {
  const e = entity(key);
  if (!e) return;
  const user = await requirePerm(`${e.perm}.hide`);
  setPublished(e, id, on, user.id);
  publish();
  revalidatePath(`/ibusinessc/e/${key}`);
}
export async function moveEntity(key: string, id: number, dir: -1 | 1) {
  const e = entity(key);
  if (!e) return;
  const user = await requirePerm(`${e.perm}.edit`);
  move(e, id, dir, user.id);
  publish();
  revalidatePath(`/ibusinessc/e/${key}`);
}
export async function reorderEntity(key: string, ids: number[]) {
  const e = entity(key);
  if (!e || !Array.isArray(ids) || !ids.every((n) => Number.isInteger(n))) return false;
  const user = await requirePerm(`${e.perm}.edit`);
  const ok = reorder(e, ids, user.id);
  if (ok) { publish(); revalidatePath(`/ibusinessc/e/${key}`); }
  return ok;
}
export async function saveGroupAction(key: string, _prev: { error?: string; ok?: boolean } | undefined, form: FormData) {
  const user = await requirePerm("texts.edit");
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
export async function runSync(kind: "products" | "offers" | "categories" | "orders" | "otp" | "all") {
  const user = await requirePerm(kind === "otp" ? "otp.sync" : "ibusiness.sync");
  await syncExternal(kind, "button");
  audit(user.id, "sync", "external", kind);
  publish();
  revalidatePath("/ibusinessc/store");
}
export async function revertEntity(key: string, id: number, auditId: number) {
  const e = entity(key);
  if (!e) return;
  const user = await requirePerm(`${e.perm}.edit`);
  const v = revertValues(e, auditId, id);
  if (v && revertRow(e, id, v, user.id)) { publish(); revalidatePath(`/ibusinessc/e/${key}/${id}`); }
}
export async function deleteForeverEntity(key: string, id: number) {
  const e = entity(key);
  if (!e) return;
  const user = await requirePerm(`${e.perm}.delete`);
  deleteForever(e, id, user.id);
  publish();
  revalidatePath("/ibusinessc/trash");
}
