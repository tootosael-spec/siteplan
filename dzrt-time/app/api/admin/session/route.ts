import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName, isAdminSessionValid } from "../../../lib/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  const valid = isAdminSessionValid(cookies().get(adminCookieName)?.value);
  return NextResponse.json({ authenticated: valid }, { status: valid ? 200 : 401 });
}
