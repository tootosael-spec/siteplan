import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
const COOKIE = "matjari_admin_session";
const MAX_AGE = 60 * 60 * 12;

function signature(exp: string) {
  return createHmac("sha256", process.env.SESSION_SECRET || "")
    .update("matjari-admin:" + exp)
    .digest("hex");
}
function validSession(req: NextRequest) {
  const raw = req.cookies.get(COOKIE)?.value || "";
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Math.floor(Date.now() / 1000)) return false;
  const expected = Buffer.from(signature(exp));
  const actual = Buffer.from(sig);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
function configError() {
  return !process.env.ADMIN_PIN || !process.env.SESSION_SECRET || !process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export async function POST(req: NextRequest) {
  if (!process.env.ADMIN_PIN || !process.env.SESSION_SECRET) {
    return NextResponse.json({ error: "إعدادات دخول الإدارة غير مكتملة في Vercel." }, { status: 503 });
  }
  let body: { pin?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 }); }
  const expected = Buffer.from(process.env.ADMIN_PIN);
  const supplied = Buffer.from(String(body.pin || ""));
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    return NextResponse.json({ error: "رمز الإدارة غير صحيح." }, { status: 401 });
  }
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  const response = NextResponse.json({ success: true });
  response.cookies.set(COOKIE, exp + "." + signature(exp), {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/", maxAge: MAX_AGE,
  });
  return response;
}

export async function GET(req: NextRequest) {
  if (!validSession(req)) return NextResponse.json({ error: "يلزم تسجيل دخول الإدارة." }, { status: 401 });
  if (configError()) return NextResponse.json({ error: "أضف SUPABASE_SERVICE_ROLE_KEY إلى متغيرات Vercel السرية ثم أعد النشر." }, { status: 503 });
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ohuzrzdwfvvkmzhsspoq.supabase.co";
  const response = await fetch(base + "/rest/v1/stores?select=id,store_name,template,created_at&order=created_at.desc&limit=200", {
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      Authorization: "Bearer " + process.env.SUPABASE_SERVICE_ROLE_KEY!,
    },
    cache: "no-store",
  });
  if (!response.ok) return NextResponse.json({ error: "تعذر جلب المتاجر من قاعدة البيانات." }, { status: 502 });
  return NextResponse.json({ stores: await response.json() });
}

export async function DELETE(req: NextRequest) {
  const response = NextResponse.json({ success: true });
  response.cookies.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
