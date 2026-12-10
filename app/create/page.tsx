"use client";
import Link from "next/link";
import {useState} from "react";
type Project={id:string;project_name:string;client_name:string};
export default function Create(){
 const [step,S]=useState(1),[name,N]=useState(""),[phone,H]=useState(""),[project,P]=useState(""),[type,T]=useState("store"),[err,E]=useState(""),[busy,B]=useState(false),[projects,Projects]=useState<Project[]>([]);
 function normalizePhone(value:string){return value.replace(/[^0-9]/g,"");}
 async function continueToProject(){
  E("");const n=normalizePhone(phone);
  if(!name.trim()){E("اكتب اسمك للمتابعة.");return;}
  if(!/^05[0-9]{8}$/.test(n)){E("أدخل رقم جوال سعودي صحيحاً يبدأ بـ 05.");return;}
  H(n);B(true);
  try{const r=await fetch("/api/customer/projects?phone="+encodeURIComponent(n));const d=await r.json();if(!r.ok)throw Error(d.error||"تعذر جلب مشاريعك");Projects(d.projects||[]);localStorage.setItem("siteplan-phone",n);if((d.projects||[]).length)S(3);else S(2);}
  catch(e){E(e instanceof Error?e.message:"تعذر جلب مشاريعك");}finally{B(false);}
 }
 async function createProject(){
  E("");if(!project.trim()){E("اكتب اسم المشروع أولاً.");return;}B(true);
  try{const r=await fetch("/api/plans",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_name:name.trim(),customer_phone:phone,project_name:project.trim(),site_type:type})});const d=await r.json();if(!r.ok)throw Error(d.error||"تعذر إنشاء المشروع");localStorage.setItem("siteplan-phone",phone);localStorage.setItem("siteplan-phone-"+d.url.split("/").pop(),phone);window.location.assign(d.url);}
  catch(e){E(e instanceof Error?e.message:"حدث خطأ غير متوقع");B(false);}
 }
 return <main className="page-shell">
  <header className="page-top"><Link href="/" className="page-brand"><span className="brand-mark">S</span><span>SitePlan</span></Link><Link href="/" className="back-link">الرئيسية ←</Link></header>
  <div className="page-heading"><span className="eyebrow">{step===1?"دخول العميل":step===2?"مشروع جديد":"مساحة العميل"}</span><h1>{step===1?"مرحباً بك في SitePlan":step===2?"أضف مشروعاً جديداً":"مشاريعك الحالية"}</h1><p>{step===1?"أدخل اسمك ورقم جوالك لعرض جميع مشاريعك في مكان واحد.":step===2?"أدخل بيانات المشروع الجديد، وبعدها يمكنك البدء في التصميم مباشرة.":"اختر المشروع الذي تريد متابعة العمل عليه، أو أضف مشروعاً جديداً."}</p></div>
  {step!==3&&<div style={{display:"flex",gap:7,marginBottom:18}}><span style={{height:4,flex:1,borderRadius:9,background:"#087e80"}}/><span style={{height:4,flex:1,borderRadius:9,background:step===2?"#087e80":"#dce7e3"}}/></div>}
  <section className="form-card">
   {step===1&&<><label>الاسم<input className="field" autoComplete="name" value={name} onChange={e=>N(e.target.value)} placeholder="اكتب اسمك"/></label><label>رقم الجوال<input className="field" inputMode="numeric" autoComplete="tel" value={phone} onChange={e=>H(e.target.value)} placeholder="05xxxxxxxx"/></label><p className="helper">رقم الجوال لربط مشاريعك باسمك فقط، دون رمز تحقق أو رسوم.</p><button className="btn" style={{width:"100%"}} onClick={continueToProject} disabled={busy}>{busy?"جارٍ البحث عن مشاريعك…":"عرض مشاريعي ←"}</button></>}
   {step===2&&<><div style={{background:"#f5faf8",border:"1px solid #e2eeea",borderRadius:12,padding:13,marginBottom:18,fontSize:13,color:"#526a6c"}}><b>{name}</b><span style={{display:"block",marginTop:4}}>{phone}</span><button className="back-link" style={{marginTop:9}} onClick={()=>S(projects.length?3:1)}>رجوع</button></div><label>اسم المشروع<input className="field" value={project} onChange={e=>P(e.target.value)} placeholder="مثال: مخطط المتجر الجديد"/></label><label>نوع الموقع<select className="field" value={type} onChange={e=>T(e.target.value)}><option value="store">متجر</option><option value="company">شركة</option><option value="restaurant">مطعم</option><option value="personal">شخصي</option></select></label><div style={{display:"flex",gap:9}}><button className="secondary" style={{flex:1}} onClick={()=>S(projects.length?3:1)}>السابق</button><button className="btn" style={{flex:2}} onClick={createProject} disabled={busy}>{busy?"جارٍ تجهيز مشروعك…":"إنشاء المشروع وبدء الرسم ←"}</button></div></>}
   {step===3&&<><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:16}}><div><b>{name}</b><small style={{display:"block",marginTop:5,color:"#65716d"}}>{phone} · {projects.length} {projects.length===1?"مشروع":"مشاريع"}</small></div><button className="secondary" onClick={()=>S(1)}>تغيير الحساب</button></div><div style={{display:"grid",gap:10}}>{projects.map((item,index)=><Link key={item.id} href={"/s/"+item.id} className="secondary" style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,padding:16,textDecoration:"none",border:"1px solid #111",borderRadius:12,color:"#111",background:"#fff"}}><span style={{display:"flex",alignItems:"center",gap:12}}><span style={{width:38,height:38,border:"1px solid #111",borderRadius:9,display:"grid",placeItems:"center",fontWeight:800}}>{index+1}</span><span><b style={{display:"block"}}>{item.project_name||"مشروع بدون اسم"}</b><small style={{display:"block",marginTop:4,color:"#65716d"}}>اضغط لفتح المشروع ومتابعة التصميم</small></span></span><b>فتح ←</b></Link>)}</div><button className="btn" style={{width:"100%",marginTop:18}} onClick={()=>{P("");T("store");S(2)}}>＋ إضافة مشروع جديد</button></>}
   {err&&<p className="error-message">{err}</p>}
  </section>
 </main>
}
