import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { db } from "@/lib/db";
import { registrationSchema } from "@/lib/validation";
import { apiError, sameOrigin, limit } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    await limit(
      "register:" + (req.headers.get("x-forwarded-for") ?? "local"),
      10,
    );
    const d = registrationSchema.parse(await req.json());
    await db.user.create({
      data: {
        name: d.name,
        email: d.email.toLowerCase(),
        passwordHash: await hash(d.password, 12),
        phone: d.phone,
      },
    });
    return NextResponse.json(
      { message: "Account created. You can now sign in." },
      { status: 201 },
    );
  } catch (e) {
    return apiError(e);
  }
}
