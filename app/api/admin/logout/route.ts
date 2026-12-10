import { NextResponse } from "next/server";
export async function POST() { const r = NextResponse.json({ ok: true }); r.cookies.set("siteplan_admin", "", { path: "/", maxAge: 0 }); return r; }