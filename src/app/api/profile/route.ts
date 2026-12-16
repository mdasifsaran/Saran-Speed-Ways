import { NextResponse } from "next/server";
import { z } from "zod";
import { compare, hash } from "bcryptjs";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { sameOrigin, apiError, HttpError } from "@/lib/security";
export async function PATCH(req: Request) {
  try {
    sameOrigin(req);
    const u = await currentUser();
    if (!u) throw new HttpError(401, "Please sign in");
    const body = await req.json();
    if (body.newPassword) {
      const d = z
          .object({
            currentPassword: z.string(),
            newPassword: z.string().min(12).max(128),
          })
          .parse(body),
        record = await db.user.findUniqueOrThrow({ where: { id: u.id } });
      if (!(await compare(d.currentPassword, record.passwordHash)))
        throw new HttpError(400, "Current password is incorrect");
      await db.user.update({
        where: { id: u.id },
        data: {
          passwordHash: await hash(d.newPassword, 12),
          sessionVersion: { increment: 1 },
        },
      });
    } else {
      const data = z
        .object({
          name: z.string().min(1).max(200),
          phone: z.string().max(20).optional(),
          company: z.string().max(200).optional(),
          gstin: z.string().max(15).optional(),
        })
        .parse(body);
      await db.user.update({ where: { id: u.id }, data });
    }
    return NextResponse.json({ message: "Account updated." });
  } catch (e) {
    return apiError(e);
  }
}
