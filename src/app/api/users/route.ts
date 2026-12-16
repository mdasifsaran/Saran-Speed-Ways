import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/data";
import { validateBranch } from "@/lib/account-management";
import { roles } from "@/lib/permissions";
import { sameOrigin, apiError, HttpError } from "@/lib/security";
export async function PATCH(req: Request) {
  try {
    sameOrigin(req);
    const actor = await authorize("employees");
    const d = z
      .object({
        id: z.string(),
        active: z.boolean().optional(),
        role: z.enum(roles).optional(),
        branchId: z
          .string()
          .nullable()
          .optional()
          .transform((value) => (value === "" ? null : value)),
      })
      .parse(await req.json());
    if (d.id === actor.id)
      throw new HttpError(
        400,
        "You cannot modify your own administrator access",
      );
    const target = await db.user.findUniqueOrThrow({ where: { id: d.id } });
    if (
      actor.role !== "SUPER_ADMIN" &&
      (["SUPER_ADMIN", "ADMIN"].includes(target.role) ||
        ["SUPER_ADMIN", "ADMIN"].includes(d.role ?? ""))
    )
      throw new HttpError(
        403,
        "Only a super administrator can manage administrator access",
      );
    if (target.role === "CUSTOMER" || d.role === "CUSTOMER")
      throw new HttpError(
        400,
        "Customer and employee account types cannot be interchanged.",
      );
    const branchId = d.branchId === undefined ? target.branchId : d.branchId;
    await validateBranch(branchId);
    if ((d.role ?? target.role) === "BRANCH_MANAGER" && !branchId)
      throw new HttpError(400, "Branch managers require an assigned branch");
    const { id, ...changes } = d;
    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: { ...changes, sessionVersion: { increment: 1 } },
      });
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: "UPDATE_ACCESS",
          entity: "users",
          entityId: id,
        },
      });
    });
    return NextResponse.json({
      message: "Account access updated. Existing sessions revoked.",
    });
  } catch (e) {
    return apiError(e);
  }
}
