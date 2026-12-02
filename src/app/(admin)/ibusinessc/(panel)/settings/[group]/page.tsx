import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { groupsDef } from "@/lib/entities";
import { getGroup } from "@/lib/content";
import GroupForm from "@/components/admin/GroupForm";
import { saveGroupAction } from "../../../actions";

export default async function GroupPage({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  const g = groupsDef.find((x) => x.key === group);
  if (!g) notFound();
  await requirePerm("texts.edit");
  const values = getGroup(g.key) as Record<string, string>;
  return (
    <>
      <h1>{g.label}</h1>
      <p className="sub">أي تعديل هنا بيظهر في الموقع بعد الحفظ.</p>
      <div className="card" style={{ maxWidth: 760 }}>
        <GroupForm action={saveGroupAction.bind(null, g.key)} fields={g.fields} values={values} />
      </div>
    </>
  );
}
