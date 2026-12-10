import {NextRequest,NextResponse} from "next/server";
import {adminDb} from "@/lib/firebase";
import {isAdmin} from "@/lib/session";

export const runtime = "nodejs";

export async function GET(_:NextRequest,{params}:{params:{id:string}}){
  try {
    const ref=adminDb().collection("site_plans").doc(params.id);
    const snap=await ref.get();
    if(!snap.exists) return NextResponse.json({error:"المخطط غير موجود"},{status:404});
    const data=snap.data()!;
    const created=data.created_at?.toDate ? data.created_at.toDate().toISOString() : data.created_at instanceof Date ? data.created_at.toISOString() : null;
    return NextResponse.json({plan:{id:snap.id,...data,created_at:created}});
  } catch {
    return NextResponse.json({error:"تعذر الاتصال بقاعدة البيانات"},{status:500});
  }
}

export async function PATCH(q:NextRequest,{params}:{params:{id:string}}){
  try {
    const b=await q.json();
    const update:Record<string,unknown>={};
    if(b.sitemap_data && typeof b.sitemap_data==="object") update.sitemap_data=b.sitemap_data;
    if(typeof b.customer_phone==="string"){
      const phone=b.customer_phone.replace(/[^0-9]/g,"");
      if(!/^05[0-9]{8}$/.test(phone)) return NextResponse.json({error:"رقم الجوال غير صحيح"},{status:400});
      const ref=adminDb().collection("site_plans").doc(params.id);
      const current=await ref.get();
      if(!current.exists) return NextResponse.json({error:"المخطط غير موجود"},{status:404});
      const existing=current.data()?.customer_phone;
      if(existing && existing!==phone) return NextResponse.json({error:"هذا المشروع مرتبط برقم جوال آخر"},{status:403});
      update.customer_phone=phone;
    }
    if(typeof b.reviewed==="boolean"){
      if(!await isAdmin()) return NextResponse.json({error:"غير مصرح"},{status:401});
      update.reviewed=b.reviewed;
    }
    if(!Object.keys(update).length) return NextResponse.json({error:"لا توجد تغييرات"},{status:400});
    const ref=adminDb().collection("site_plans").doc(params.id);
    const snap=await ref.get();
    if(!snap.exists) return NextResponse.json({error:"المخطط غير موجود"},{status:404});
    await ref.update(update);
    return NextResponse.json({ok:true});
  } catch(e) {
    return NextResponse.json({error:e instanceof Error?e.message:"تعذر الحفظ"},{status:500});
  }
}