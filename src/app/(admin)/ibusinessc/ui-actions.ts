"use server";
import { revalidatePath } from "next/cache";
import { requirePerm } from "@/lib/auth";
import { deleteMessageForever, resetUiText, saveUiText, setMessageStatus, trashMessage } from "@/lib/ui-admin";

export async function saveUiTextAction(key: string, form: FormData) {
  const u = await requirePerm("uitexts.edit");
  saveUiText(u.id, key, String(form.get("value") ?? ""));
  revalidatePath("/", "layout");
}
export async function resetUiTextAction(key: string) {
  const u = await requirePerm("uitexts.edit");
  resetUiText(u.id, key);
  revalidatePath("/", "layout");
}
export async function messageStatusAction(id: number, status: "new" | "read" | "done") { const u = await requirePerm("messages.edit"); setMessageStatus(u.id, id, status); revalidatePath("/ibusinessc/messages"); }
export async function messageTrashAction(id: number, on: boolean) { const u = await requirePerm("messages.edit"); trashMessage(u.id, id, on); revalidatePath("/ibusinessc/messages"); }
export async function messageDeleteAction(id: number) { const u = await requirePerm("messages.delete"); deleteMessageForever(u.id, id); revalidatePath("/ibusinessc/messages"); }
