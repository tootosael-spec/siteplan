"use client";
import Link from "next/link";
import {useState} from "react";
export default function Create(){
 const[c,C]=useState(""),[p,P]=useState(""),[t,T]=useState("store"),[url,U]=useState(""),[err,E]=useState(""),[busy,B]=useState(false);
 async function go(){E("");if(!c.trim()||!p.trim()){E("أكمل اسم العميل واسم المشروع أولاً.");return;}B(true);try{const r=await fetch("/api/plans",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_name:c,project_name:p,site_type:t})});const d=await r.json();if(!r.ok)throw Error(d.error||"تعذر إنشاء المخطط");U(location.origin+d.url);}catch(e){E(e instanceof Error?e.message:"حدث خطأ غير متوقع");}finally{B(false)}}
 return <main className="page-shell">
  <header className="page-top"><Link href="/" className="page-brand"><span className="brand-mark">S</span><span>SitePlan</span></Link><Link href="/" className="back-link">العودة للرئيسية ←</Link></header>
  <div className="page-heading"><span className="eyebrow">خطوة البداية</span><h1>أنشئ مخطط مشروعك</h1><p>أدخل بيانات بسيطة لننشئ لك مساحة رسم خاصة بمشروعك، ويمكنك فتحها ومتابعتها من جوالك.</p></div>
  <section className="form-card">
   <label>اسم العميل<input className="field" value={c} onChange={e=>C(e.target.value)} placeholder="مثال: أحمد محمد"/></label>
   <label>اسم المشروع<input className="field" value={p} onChange={e=>P(e.target.value)} placeholder="مثال: مخطط المتجر الجديد"/></label>
   <label>نوع الموقع<select className="field" value={t} onChange={e=>T(e.target.value)}><option value="store">متجر</option><option value="company">شركة</option><option value="restaurant">مطعم</option><option value="personal">شخصي</option></select></label>
   <button className="btn" style={{width:"100%",marginTop:4}} onClick={go} disabled={busy}>{busy?"جارٍ إنشاء المخطط…":"إنشاء مساحة الرسم ←"}</button>
   <p className="helper">بعد الإنشاء سيظهر لك رابط خاص. افتحه من جوالك وابدأ الرسم مباشرة.</p>
   {err&&<p className="error-message">{err}</p>}
   {url&&<div className="success-link"><b>تم إنشاء مخططك بنجاح</b><p>احتفظ بهذا الرابط للعودة إلى مشروعك:</p><a href={url}>{url}</a><button className="secondary" style={{marginTop:12}} onClick={()=>navigator.clipboard?.writeText(url)}>نسخ الرابط</button><Link className="btn" style={{marginTop:12,display:"flex"}} href={url.replace(location.origin,"")}>فتح مساحة الرسم</Link></div>}
  </section>
 </main>
}