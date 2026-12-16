import { NextResponse } from "next/server";
import { phoneSchema, phoneVerification } from "@/lib/phone-auth";
import { apiError, sameOrigin, limit } from "@/lib/security";
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const phone = phoneSchema.parse((await req.json()).phone);
    await limit("phone-send:" + phone, 5);
    await limit(
      "phone-ip:" +
        (req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"),
      15,
    );
    await phoneVerification(phone);
    return NextResponse.json({ message: "Verification code sent." });
  } catch (e) {
    return apiError(e);
  }
}
