import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { apiError, sameOrigin, limit } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    await limit(
      "newsletter:" + (req.headers.get("x-forwarded-for") ?? "local"),
      10,
    );
    const { email } = z.object({ email: z.email() }).parse(await req.json());
    await db.newsletterSubscriber.upsert({
      where: { email },
      create: { email },
      update: {},
    });
    return NextResponse.json({ message: "Subscription saved." });
  } catch (e) {
    return apiError(e);
  }
}
