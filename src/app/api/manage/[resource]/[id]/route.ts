import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize, delegate } from "@/lib/data";
import { resources, type ResourceName } from "@/lib/resources";
import { apiError, sameOrigin, HttpError } from "@/lib/security";
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ resource: string; id: string }> },
) {
  try {
    sameOrigin(req);
    const { resource, id } = await params,
      u = await authorize(resource);
    if (!(resource in resources)) throw new HttpError(404, "Unknown resource");
    if (["CUSTOMER", "DRIVER", "BRANCH_MANAGER"].includes(u.role))
      throw new HttpError(
        403,
        "Please contact your operations team to amend this record",
      );
    const r = resource as ResourceName;
    const data = z
      .object(resources[r].fields)
      .partial()
      .parse(await req.json());
    const result = await delegate(r).update({ where: { id }, data });
    await db.auditLog.create({
      data: { userId: u.id, action: "UPDATE", entity: resource, entityId: id },
    });
    return NextResponse.json(result);
  } catch (e) {
    return apiError(e);
  }
}
