import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { loginDestination } from "@/lib/login-return";
export async function GET(req: NextRequest) {
  const user = await currentUser();
  const target = user
    ? loginDestination(
        user.role,
        req.nextUrl.searchParams.get("next") ?? undefined,
      )
    : "/login";
  return NextResponse.redirect(new URL(target, req.url));
}
