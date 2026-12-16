import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { loginDestination } from "@/lib/login-return";
export async function GET(req: NextRequest) {
  const user = await currentUser();
  const native = req.headers.get("user-agent")?.includes("SaranAndroid/");
  const target = user
    ? loginDestination(
        user.role,
        req.nextUrl.searchParams.get("next") ??
          (native ? "/app/dashboard" : undefined),
      )
    : native
      ? "/app"
      : "/login";
  return NextResponse.redirect(new URL(target, req.url));
}
