import { siteUrl } from "@/lib/site-url";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createHash, randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { apiError, sameOrigin, limit, HttpError } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    await limit(
      "account:" + (req.headers.get("x-forwarded-for") ?? "local"),
      10,
    );
    const body = await req.json();
    if (body.token) {
      const d = z
        .object({
          token: z.string().min(32),
          password: z.string().min(12).max(128),
        })
        .parse(body);
      await db.$transaction(async (tx) => {
        const digest = createHash("sha256").update(d.token).digest("hex"),
          token = await tx.authToken.findUnique({ where: { digest } });
        if (!token || token.purpose !== "RESET" || token.expiresAt < new Date())
          throw new HttpError(400, "This reset link has expired or is invalid");
        await tx.authToken.delete({ where: { id: token.id } });
        await tx.user.update({
          where: { id: token.userId },
          data: {
            passwordHash: await hash(d.password, 12),
            sessionVersion: { increment: 1 },
          },
        });
      });
      return NextResponse.json({
        message: "Password reset. You can now sign in.",
      });
    }
    const { email } = z.object({ email: z.email() }).parse(body);
    if (!process.env.EMAIL_API_URL || !process.env.EMAIL_API_KEY)
      throw new HttpError(
        503,
        "Email recovery is not configured. Contact your administrator.",
      );
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (user) {
      const token = randomBytes(32).toString("hex");
      await db.authToken.create({
        data: {
          digest: createHash("sha256").update(token).digest("hex"),
          purpose: "RESET",
          userId: user.id,
          expiresAt: new Date(Date.now() + 1800000),
        },
      });
      await sendEmail(
        email,
        "Reset your SARAN SPEED WAYS password",
        `${siteUrl()}/reset-password?token=${token}`,
      );
    }
    return NextResponse.json({
      message: "If the account exists, a reset link has been sent.",
    });
  } catch (e) {
    return apiError(e);
  }
}
