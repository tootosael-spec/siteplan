import {NextRequest,NextResponse} from "next/server";
import {adminDb} from "@/lib/firebase";
import {isAdmin} from "@/lib/session";
import {randomUUID} from "crypto";

export const runtime = "nodejs";

export async function POST(q:NextRequest){
  if(!await isAdmin()) return NextResponse.json({error:"غير مصرح"},{status:401});
  try {
    const b=await q.json();
    if(!b.client_name||!b.project_name||!["store","company","restaurant","personal"].includes(b.site_type))
      return NextResponse.json({error:"أكمل البيانات المطلوبة"},{status:400});
    const id=randomUUID();
    await adminDb().collection("site_plans").doc(id).set({
      client_name:String(b.client_name).trim(),
      project_name:String(b.project_name).trim(),
      site_type:b.site_type,
      sitemap_data:{pages:[],connections:[]},
      reviewed:false,
      created_at:new Date()
    });
    return NextResponse.json({url:"/s/"+id});
  } catch(e) {
    return NextResponse.json({error:e instanceof Error?e.message:"فشل الإنشاء"},{status:500});
  }
}