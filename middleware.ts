import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Login must remain reachable before an admin session exists.
  if (path.startsWith("/api/admin/") && path !== "/api/admin/login" && !request.cookies.get("siteplan_admin")?.value) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  if ((path === "/create" || path.startsWith("/dashboard/")) && !request.cookies.get("siteplan_admin")?.value) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/create", "/dashboard/:path*", "/api/admin/:path*"],
};
