"use server";
import { revalidatePath } from "next/cache";
import { requirePerm } from "@/lib/auth";
import { deleteProblem, deleteResolved, resolveProblem } from "@/lib/errors";

export async function resolveAction(id: number, solved: boolean) {
  const u = await requirePerm("errors.edit");
  resolveProblem(u.id, id, solved);
  revalidatePath("/ibusinessc/errors");
}
export async function deleteErrorAction(id: number) {
  const u = await requirePerm("errors.delete");
  deleteProblem(u.id, id);
  revalidatePath("/ibusinessc/errors");
}
export async function deleteSolvedAction() {
  const u = await requirePerm("errors.delete");
  deleteResolved(u.id);
  revalidatePath("/ibusinessc/errors");
}
