import {NextResponse} from "next/server";
import {adminDb} from "@/lib/firebase";
import {isAdmin} from "@/lib/session";

export const runtime = "nodejs";

export async function GET(){
  if(!await isAdmin()) return NextResponse.json({error:"غير مصرح"},{status:401});
  try {
    const snap=await adminDb().collection("site_plans").get();
    const plans=snap.docs.map(doc=>{
      const data=doc.data();
      const rawDate=data.created_at;
      const createdAt=rawDate?.toDate ? rawDate.toDate().toISOString() : rawDate instanceof Date ? rawDate.toISOString() : null;
      return {
        id:doc.id,
        project_name:String(data.project_name||"مشروع بدون اسم"),
        client_name:String(data.client_name||"غير مسجل"),
        customer_phone:String(data.customer_phone||"غير مسجل"),
        created_at:createdAt,
        page_count:Array.isArray(data.sitemap_data?.pages)?data.sitemap_data.pages.length:0,
        design_code:JSON.stringify(data.sitemap_data||{pages:[]},null,2)
      };
    }).sort((a,b)=>(b.created_at||"").localeCompare(a.created_at||""));
    return NextResponse.json({plans});
  } catch(e) {
    return NextResponse.json({error:e instanceof Error?e.message:"تعذر تحميل المشاريع"},{status:500});
  }
}
