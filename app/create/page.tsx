"use client";
import Link from "next/link";
import {useState} from "react";
export default function Create(){
 const [step,S]=useState(1),[name,N]=useState(""),[phone,H]=useState(""),[project,P]=useState(""),[type,T]=useState("store"),[err,E]=useState(""),[busy,B]=useState(false);
 function continueToProject(){
  E("");
  if(!name.trim()){E("اكتب اسمك للمتابعة.");return;}
  if(!/^05[0-9]{8}$/.test(phone.replace(/[^0-9]/g,""))){E("أدخل رقم جوال سعودي صحيحاً يبدأ بـ 05.");return;}
  H(phone.replace(/[^0-9]/g,""));S(2);
 }
 async function createProject(){
  E("");
  if(!project.trim()){E("اكتب اسم المشروع أولاً.");return;}
  B(true);
  try{
   const r=await fetch("/api/plans",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_name:name.trim(),customer_phone:phone,project_name:project.trim(),site_type:type})});
   const d=await r.json();
   if(!r.ok)throw Error(d.error||"تعذر إنشاء المشروع");
   localStorage.setItem("siteplan-phone-"+d.url.split("/").pop(),phone);
   window.location.assign(d.url);
  }catch(e){E(e instanceof Error?e.message:"حدث خطأ غير متوقع");B(false);}
 }
 return <main className="page-shell">
  <header className="page-top"><Link href="/" className="page-brand"><span className="brand-mark">S</span><span>SitePlan</span></Link><Link href="/" className="back-link">الرئيسية ←</Link></header>
  <div className="page-heading"><span className="eyebrow">{step===1?"التسجيل":"بيانات المشروع"}</span><h1>{step===1?"أهلاً بك في SitePlan":"ما المشروع الذي تريد تخطيطه؟"}</h1><p>{step===1?"سجّل اسمك ورقم جوالك أولاً، لتُحفظ جميع مشاريعك في مساحة واحدة.":"اختر نوع الموقع واكتب اسم المشروع، ثم ابدأ الرسم مباشرة."}</p></div>
  <div style={{display:"flex",gap:7,marginBottom:18}}><span style={{height:4,flex:1,borderRadius:9,background:"#087e80"}}/><span style={{height:4,flex:1,borderRadius:9,background:step===2?"#087e80":"#dce7e3"}}/></div>
  <section className="form-card">
   {step===1?<><label>الاسم<input className="field" autoComplete="name" value={name} onChange={e=>N(e.target.value)} placeholder="اكتب اسمك"/></label><label>رقم الجوال<input className="field" inputMode="numeric" autoComplete="tel" value={phone} onChange={e=>H(e.target.value)} placeholder="05xxxxxxxx"/></label><p className="helper">رقم الجوال لربط مشاريعك باسمك فقط، دون رمز تحقق أو رسوم.</p><button className="btn" style={{width:"100%"}} onClick={continueToProject}>متابعة ←</button></>:<><div style={{background:"#f5faf8",border:"1px solid #e2eeea",borderRadius:12,padding:13,marginBottom:18,fontSize:13,color:"#526a6c"}}><b>{name}</b><span style={{display:"block",marginTop:4}}>{phone}</span><button className="back-link" style={{marginTop:9}} onClick={()=>S(1)}>تعديل البيانات</button></div><label>اسم المشروع<input className="field" value={project} onChange={e=>P(e.target.value)} placeholder="مثال: مخطط المتجر الجديد"/></label><label>نوع الموقع<select className="field" value={type} onChange={e=>T(e.target.value)}><option value="store">متجر</option><option value="company">شركة</option><option value="restaurant">مطعم</option><option value="personal">شخصي</option></select></label><div style={{display:"flex",gap:9}}><button className="secondary" style={{flex:1}} onClick={()=>S(1)}>السابق</button><button className="btn" style={{flex:2}} onClick={createProject} disabled={busy}>{busy?"جارٍ تجهيز مشروعك…":"إنشاء المشروع وبدء الرسم ←"}</button></div></>}
   {err&&<p className="error-message">{err}</p>}
  </section>
 </main>
}