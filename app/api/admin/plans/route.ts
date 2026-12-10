import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { isAdmin } from "@/lib/session";
export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  try { const { data, error } = await getSupabase().from("site_plans").select("*").order("created_at", { ascending: false }); if (error) throw error; return NextResponse.json({ plans: data }); }
  catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "تعذر تحميل المخططات" }, { status: 500 }); }
}