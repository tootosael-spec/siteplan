import {NextRequest,NextResponse} from "next/server";
import {adminDb} from "@/lib/firebase";
import {isAdmin} from "@/lib/session";
import {randomUUID} from "crypto";

export const runtime = "nodejs";

export async function POST(q:NextRequest){
  try {
    const b=await q.json();
    const clientName=String(b.client_name||"").trim();
    const projectName=String(b.project_name||"").trim();
    const siteType=b.site_type;
    const phone=String(b.customer_phone||"").replace(/[^0-9]/g,"");
    if(!clientName||!projectName||!["store","company","restaurant","personal"].includes(siteType))
      return NextResponse.json({error:"أكمل البيانات المطلوبة"},{status:400});
    if(phone){
      if(!/^05[0-9]{8}$/.test(phone)) return NextResponse.json({error:"أدخل رقم جوال سعودي صحيحاً يبدأ بـ 05"},{status:400});
    } else if(!await isAdmin()) {
      return NextResponse.json({error:"أدخل رقم الجوال للمتابعة"},{status:400});
    }
    const id=randomUUID();
    await adminDb().collection("site_plans").doc(id).set({
      client_name:clientName,
      project_name:projectName,
      site_type:siteType,
      ...(phone?{customer_phone:phone}:{}),
      sitemap_data:{pages:[],connections:[]},
      reviewed:false,
      created_at:new Date()
    });
    return NextResponse.json({url:"/s/"+id});
  } catch(e) {
    return NextResponse.json({error:e instanceof Error?e.message:"فشل الإنشاء"},{status:500});
  }
}
