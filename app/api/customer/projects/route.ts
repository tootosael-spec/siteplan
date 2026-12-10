import {NextRequest,NextResponse} from "next/server";
import {adminDb} from "@/lib/firebase";
export const runtime="nodejs";
export async function GET(q:NextRequest){
 const phone=(q.nextUrl.searchParams.get("phone")||"").replace(/[^0-9]/g,"");
 if(!/^05[0-9]{8}$/.test(phone)) return NextResponse.json({error:"رقم الجوال غير صحيح"},{status:400});
 try{
  const snap=await adminDb().collection("site_plans").where("customer_phone","==",phone).limit(30).get();
  const projects=snap.docs.map(d=>({id:d.id,project_name:d.data().project_name,client_name:d.data().client_name}));
  return NextResponse.json({projects});
 }catch{return NextResponse.json({error:"تعذر جلب المشاريع"},{status:500});}
}