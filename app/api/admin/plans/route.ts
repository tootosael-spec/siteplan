import {NextResponse} from "next/server";
import {adminDb} from "@/lib/firebase";
import {isAdmin} from "@/lib/session";

export const runtime = "nodejs";

export async function GET(){
  if(!await isAdmin()) return NextResponse.json({error:"غير مصرح"},{status:401});
  try {
    const snap=await adminDb().collection("site_plans").orderBy("created_at","desc").get();
    const plans=snap.docs.map(doc=>{
      const data=doc.data();
      const created=data.created_at?.toDate ? data.created_at.toDate().toISOString() : data.created_at instanceof Date ? data.created_at.toISOString() : null;
      return {id:doc.id,...data,created_at:created};
    });
    return NextResponse.json({plans});
  } catch(e) {
    return NextResponse.json({error:e instanceof Error?e.message:"تعذر التحميل"},{status:500});
  }
}