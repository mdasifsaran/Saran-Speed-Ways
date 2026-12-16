import { authorizePage } from "@/lib/page-auth";
import { formOptions } from "@/lib/form-options";
import { notFound } from "next/navigation";
import { delegate } from "@/lib/data";
import { resources, type ResourceName } from "@/lib/resources";
import { SimpleForm } from "@/components/forms";
export default async function Page({
  params,
}: {
  params: Promise<{ module: string; id: string }>;
}) {
  const { module, id } = await params,
    u = await authorizePage(module);
  if (
    !(module in resources) ||
    ["CUSTOMER", "DRIVER", "BRANCH_MANAGER"].includes(u.role)
  )
    notFound();
  const r = module as ResourceName,
    items = await delegate(r).findMany({ where: { id }, take: 1 });
  if (!items.length) notFound();
  const initial = Object.fromEntries(
    Object.entries(items[0]).map(([k, v]) => [
      k,
      v instanceof Date
        ? v.toISOString().slice(0, 10)
        : v === null
          ? ""
          : typeof v === "object"
            ? String(v)
            : v,
    ]),
  );
  return (
    <>
      <h1 className="page-title">Edit {resources[r].title}</h1>
      <div className="card">
        <SimpleForm
          endpoint={`/api/manage/${module}/${id}`}
          method="PATCH"
          fields={Object.keys(resources[r].fields)}
          initial={initial}
          options={await formOptions(Object.keys(resources[r].fields), u)}
          submit="Save changes"
        />
      </div>
    </>
  );
}
