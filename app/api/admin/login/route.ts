import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/lib/session";
export async function POST(req: NextRequest) {
  const { pin } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PIN || String(pin) !== process.env.ADMIN_PIN) return NextResponse.json({ error: "الرقم السري غير صحيح" }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  const value = String(Date.now());
  const secret = process.env.SESSION_SECRET;
  if (!secret) return NextResponse.json({ error: "SESSION_SECRET غير مضبوط" }, { status: 500 });
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)))).map(x => x.toString(16).padStart(2,"0")).join("");
  response.cookies.set("siteplan_admin", value + "." + sig, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 604800 });
  return response;
}