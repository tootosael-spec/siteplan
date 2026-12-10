import { NextRequest, NextResponse } from "next/server";
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path.startsWith("/api/admin/login")) return NextResponse.next();
  if (path.startsWith("/api/admin") || path === "/create" || path.startsWith("/dashboard")) {
    if (!request.cookies.get("siteplan_admin")?.value) {
      if (path.startsWith("/api/")) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
      const url = request.nextUrl.clone(); url.pathname = "/dashboard"; return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}
export const config = { matcher: ["/create", "/dashboard/:path*", "/api/admin/:path*"] };