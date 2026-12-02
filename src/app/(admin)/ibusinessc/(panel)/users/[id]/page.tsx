import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { displayEmail, listRoles, listUsers } from "@/lib/users";
import { grantable } from "@/lib/permissions";
import UserForm from "@/components/admin/UserForm";

export const dynamic = "force-dynamic";
export default async function UserEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const me = await requirePerm(isNew ? "users.create" : "users.edit");
  const user = isNew ? undefined : listUsers().find((u) => u.id === Number(id));
  if (!isNew && !user) notFound();
  // only roles the actor may hand out are offered (nobody gives what they do not hold)
  const roles = listRoles().filter((r) => (r.slug === "super-admin" ? me.isSuper : grantable(me, r.perms).ok) || user?.roles.some((x) => x.id === r.id));
  return (
    <>
      <h1>{isNew ? "مستخدم جديد" : `تعديل ${user!.username}`}</h1>
      <div className="card" style={{ maxWidth: 640 }}>
        <UserForm id={isNew ? null : Number(id)} values={{ username: user?.username ?? "", name: user?.name ?? "", email: user ? displayEmail(user.email) : "", roleIds: user?.roles.map((r) => r.id) ?? [] }} roles={roles.map((r) => ({ id: r.id, name: r.name, slug: r.slug }))} mine={user?.id === me.id} />
      </div>
    </>
  );
}
