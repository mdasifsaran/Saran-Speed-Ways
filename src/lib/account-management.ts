import { randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { authorize } from "./data";
import { roles } from "./permissions";
import { HttpError } from "./security";
export function generatedPassword() {
  return "Ssw!" + randomBytes(18).toString("base64url");
}
export function accountLogin(role: string) {
  return role === "CUSTOMER"
    ? "/login"
    : ["ADMIN", "SUPER_ADMIN"].includes(role)
      ? "/admin/login"
      : "/employee/login";
}
export async function validateBranch(branchId?: string | null) {
  if (
    branchId &&
    !(await db.branch.findFirst({ where: { id: branchId, status: "ACTIVE" } }))
  )
    throw new HttpError(400, "Choose an active branch.");
}
export async function createAccount(body: unknown, customer = false) {
  const actor = await authorize("employees");
  const d = z
    .object({
      name: z.string().trim().min(1).max(100),
      email: z.email().max(254),
      role: z.enum(roles).optional(),
      branchId: z.string().optional(),
    })
    .parse(body);
  const role = customer ? "CUSTOMER" : d.role;
  if (!role || (!customer && role === "CUSTOMER"))
    throw new HttpError(400, "Choose an employee role.");
  if (actor.role !== "SUPER_ADMIN" && ["SUPER_ADMIN", "ADMIN"].includes(role))
    throw new HttpError(
      403,
      "Only a super administrator can create administrators.",
    );
  if (role === "BRANCH_MANAGER" && !d.branchId)
    throw new HttpError(400, "Branch managers require a branch.");
  await validateBranch(d.branchId);
  const password = generatedPassword();
  const passwordHash = await hash(password, 12);
  try {
    const user = await db.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: d.name,
          email: d.email.toLowerCase(),
          role,
          passwordHash,
          branchId: customer ? null : d.branchId || null,
        },
        select: { id: true, name: true, email: true, role: true },
      });
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: "CREATE_ACCOUNT",
          entity: "users",
          entityId: created.id,
        },
      });
      return created;
    });
    return {
      ...user,
      password,
      loginPath: accountLogin(role),
      message:
        "Account created. Copy the credentials now; the password is not shown again.",
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      throw new HttpError(409, "An account with this email already exists.");
    throw error;
  }
}
