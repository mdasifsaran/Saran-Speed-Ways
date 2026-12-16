import { NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "bcryptjs";
import { db } from "@/lib/db";
import { authorize } from "@/lib/data";
import { generatedPassword, accountLogin } from "@/lib/account-management";
import { sameOrigin, apiError, HttpError, limit } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const actor = await authorize("employees");
    await limit("admin-password-reset:" + actor.id, 30);
    const { id } = z.object({ id: z.string().min(1) }).parse(await req.json());
    if (id === actor.id)
      throw new HttpError(400, "Use your profile to change your own password.");
    const target = await db.user.findUnique({ where: { id } });
    if (!target || target.role === "CUSTOMER")
      throw new HttpError(404, "Employee not found.");
    if (
      actor.role !== "SUPER_ADMIN" &&
      ["SUPER_ADMIN", "ADMIN"].includes(target.role)
    )
      throw new HttpError(
        403,
        "Only a super administrator can reset administrator passwords.",
      );
    if (!target.active)
      throw new HttpError(
        400,
        "Activate this account before resetting its password.",
      );
    const password = generatedPassword(),
      passwordHash = await hash(password, 12);
    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: { passwordHash, sessionVersion: { increment: 1 } },
      });
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: "RESET_PASSWORD",
          entity: "users",
          entityId: id,
        },
      });
    });
    return NextResponse.json(
      {
        email: target.email,
        password,
        loginPath: accountLogin(target.role),
        message: "Password reset. Previous sessions have been revoked.",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
