import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieName } from "../../../../lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function forward(method: "GET" | "PATCH", body?: unknown) {
  const token = cookies().get(adminCookieName)?.value;
  if (!token) return NextResponse.json({ error: "سجّل دخول الإدارة أولاً" }, { status: 401 });
  const endpoint = process.env.NEXT_PUBLIC_DZRT_API_URL;
  const apiKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!endpoint || !apiKey) return NextResponse.json({ error: "إعدادات الاتصال غير مكتملة" }, { status: 500 });
  try {
    const response = await fetch(endpoint, {
      method,
      cache: "no-store",
      headers: {
        apikey: apiKey,
        "Content-Type": "application/json",
        "x-admin-session": token,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ error: "تعذر الاتصال بالخادم" }, { status: 502 });
  }
}

export async function GET() { return forward("GET"); }
export async function PATCH(request: Request) {
  try { return forward("PATCH", await request.json()); }
  catch { return NextResponse.json({ error: "الطلب غير صالح" }, { status: 400 }); }
}
