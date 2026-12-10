import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { isAdmin } from "@/lib/session";
export async function POST(req: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  try {
    const body = await req.json();
    if (!body.client_name || !body.project_name || !["store","company","restaurant","personal"].includes(body.site_type)) return NextResponse.json({ error: "أكمل البيانات المطلوبة" }, { status: 400 });
    const db = getSupabase();
    const { data, error } = await db.from("site_plans").insert({ client_name: body.client_name, project_name: body.project_name, site_type: body.site_type, sitemap_data: { pages: [], connections: [] } }).select("id").single();
    if (error) throw error;
    return NextResponse.json({ id: data.id, url: "/s/" + data.id });
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "تعذر إنشاء المخطط" }, { status: 500 }); }
}