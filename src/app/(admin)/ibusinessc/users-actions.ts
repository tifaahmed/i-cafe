"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, requirePerm } from "@/lib/auth";
import { changeOwnPassword, deleteRole, saveRole, saveUser, setUserDisabled } from "@/lib/users";

type State = { error?: string } | undefined;

export async function saveUserAction(id: number | null, _p: State, form: FormData): Promise<State> {
  const actor = await requirePerm(id ? "users.edit" : "users.create");
  const r = saveUser({ ...actor, id: actor.id }, id, {
    username: String(form.get("username") ?? ""), name: String(form.get("name") ?? ""), email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""), roleIds: form.getAll("roles").map(Number).filter(Boolean),
  });
  if (!r.ok) return { error: r.error };
  revalidatePath("/ibusinessc/users");
  redirect("/ibusinessc/users?saved=1");
}
export async function disableUserAction(id: number, disabled: boolean) {
  const actor = await requirePerm("users.disable");
  setUserDisabled({ ...actor, id: actor.id }, id, disabled);
  revalidatePath("/ibusinessc/users");
}
export async function saveRoleAction(id: number | null, _p: State, form: FormData): Promise<State> {
  const actor = await requirePerm(id ? "roles.edit" : "roles.create");
  const r = saveRole({ ...actor, id: actor.id }, id, String(form.get("name") ?? ""), form.getAll("perm").map(String));
  if (!r.ok) return { error: r.error };
  revalidatePath("/ibusinessc/roles");
  redirect("/ibusinessc/roles?saved=1");
}
export async function deleteRoleAction(id: number) {
  const actor = await requirePerm("roles.delete");
  deleteRole({ ...actor, id: actor.id }, id);
  revalidatePath("/ibusinessc/roles");
}
export async function changePasswordAction(_p: { error?: string; ok?: boolean } | undefined, form: FormData) {
  const me = await requireUser();
  const a = String(form.get("next") ?? ""), b = String(form.get("confirm") ?? "");
  if (a !== b) return { error: "كلمتا المرور الجديدتان مش متطابقتين." };
  const r = changeOwnPassword(me.id, String(form.get("current") ?? ""), a);
  return r.ok ? { ok: true } : { error: r.error };
}
