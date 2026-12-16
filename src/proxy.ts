import { NextRequest, NextResponse } from "next/server";
export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const match = path.match(/^\/(admin|customer|employee)(\/.*)?$/);
  const h = new Headers(req.headers);
  h.delete("x-portal");
  h.delete("x-legacy-path");
  if (match && match[2] !== "/login") {
    h.set("x-portal", match[1]);
    const url = req.nextUrl.clone();
    url.pathname =
      "/portal" + (match[2] && match[2] !== "/" ? match[2] : "/dashboard");
    return NextResponse.rewrite(url, { request: { headers: h } });
  }
  if (path.startsWith("/portal")) h.set("x-legacy-path", path);
  return NextResponse.next({ request: { headers: h } });
}
export const config = {
  matcher: [
    "/admin/:path*",
    "/customer/:path*",
    "/employee/:path*",
    "/portal/:path*",
  ],
};
