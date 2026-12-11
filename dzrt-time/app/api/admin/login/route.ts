import { NextResponse } from "next/server";
import { adminCookieName, adminSessionSeconds, createAdminSession, verifyPin } from "../../../lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const pin = typeof body.pin === "string" ? body.pin : "";
    if (!verifyPin(pin)) {
      return NextResponse.json({ error: "رمز الإدارة غير صحيح" }, { status: 401 });
    }

    const session = createAdminSession();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(adminCookieName, session.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: adminSessionSeconds,
      expires: new Date(session.expires * 1000),
    });
    return response;
  } catch {
    return NextResponse.json({ error: "تعذر تسجيل الدخول حالياً" }, { status: 500 });
  }
}
