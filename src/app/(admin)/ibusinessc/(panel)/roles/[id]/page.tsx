import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { allPerms, holds, resources, verbLabel } from "@/lib/permissions";
import { listRoles } from "@/lib/users";
import RoleForm from "@/components/admin/RoleForm";

export const dynamic = "force-dynamic";
export default async function RoleEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const me = await requirePerm(isNew ? "roles.create" : "roles.view");
  const role = isNew ? undefined : listRoles().find((r) => r.id === Number(id));
  if (!isNew && !role) notFound();
  const locked = !isNew && (role!.slug === "super-admin" || !holds(me, "roles.edit"));
  const held = allPerms().filter((p) => holds(me, p));
  const rs = resources().filter((r) => r.group !== "المتجر" || true).map((r) => ({ key: r.key, label: r.label, verbs: r.verbs, group: r.group }));
  return (
    <>
      <h1>{isNew ? "دور جديد" : role!.name}</h1>
      {role?.slug === "super-admin" && <p className="sub">الأدمن الأعلى بيملك كل الصلاحيات دايمًا وما بيتعدّلش.</p>}
      <RoleForm id={isNew ? null : Number(id)} name={role?.name ?? ""} resources={rs} verbLabel={verbLabel} selected={role?.slug === "super-admin" ? allPerms() : role?.perms ?? []} held={held} locked={locked} />
    </>
  );
}
