"use client";
import {useEffect,useState} from "react";

type Plan={id:string;project_name:string;client_name:string;customer_phone:string;page_count:number;design_code:string};

export default function Dashboard(){
  const [pin,P]=useState("");
  const [logged,L]=useState(false);
  const [plans,S]=useState<Plan[]>([]);
  const [err,E]=useState("");
  const [busy,B]=useState(false);

  async function load(){
    B(true); E("");
    try{
      const r=await fetch("/api/admin/plans",{cache:"no-store"});
      const d=await r.json();
      if(!r.ok) throw Error(d.error||"تعذر تحميل المشاريع");
      S(d.plans||[]); L(true);
    }catch(e){E(e instanceof Error?e.message:"تعذر تحميل المشاريع");}
    finally{B(false);}
  }

  async function login(){
    E("");
    try{
      const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pin})});
      const d=await r.json();
      if(!r.ok) throw Error(d.error||"تعذر الدخول");
      await load();
    }catch(e){E(e instanceof Error?e.message:"تعذر الدخول");}
  }

  useEffect(()=>{
    fetch("/api/admin/plans",{cache:"no-store"}).then(async r=>{
      if(r.ok){const d=await r.json();S(d.plans||[]);L(true);}
    }).catch(()=>{});
  },[]);

  if(!logged) return <main dir="rtl" style={{maxWidth:420,margin:"12vh auto",padding:20}}>
    <section className="panel">
      <h1 style={{fontSize:26,fontWeight:800,marginBottom:18}}>دخول الإدارة</h1>
      <input className="field" type="password" inputMode="numeric" value={pin} onChange={e=>P(e.target.value)} placeholder="الرقم السري"/>
      <button className="btn" style={{marginTop:14,width:"100%"}} onClick={login}>دخول</button>
      {err&&<p className="error-message">{err}</p>}
    </section>
  </main>;

  return <main dir="rtl" style={{maxWidth:900,margin:"auto",padding:20}}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginBottom:20}}>
      <div>
        <h1 style={{fontSize:28,fontWeight:900}}>مشاريع SitePlan</h1>
        <p style={{color:"#8da5a1",marginTop:5}}>المشاريع وبيانات التصاميم المحفوظة كأكواد منظمة</p>
      </div>
      <button className="secondary" onClick={load} disabled={busy}>{busy?"جارٍ التحديث…":"تحديث القائمة"}</button>
    </header>
    {err&&<p className="error-message">{err}</p>}
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
      <b>جميع المشاريع</b><span className="helper">{plans.length} مشروع</span>
    </div>
    <div style={{display:"grid",gap:12}}>
      {plans.map(p=><article key={p.id} className="panel" style={{padding:18}}>
        <h2 style={{fontSize:19,fontWeight:800,marginBottom:12}}>{p.project_name}</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12}}>
          <div><small style={{display:"block",color:"#8da5a1",marginBottom:5}}>صاحب المشروع</small><strong>{p.client_name}</strong></div>
          <div><small style={{display:"block",color:"#8da5a1",marginBottom:5}}>رقم الجوال</small>{/^05[0-9]{8}$/.test(p.customer_phone)?<a href={"tel:"+p.customer_phone} dir="ltr" style={{display:"inline-block",fontWeight:800,textDecoration:"none"}}>{p.customer_phone}</a>:<strong>{p.customer_phone}</strong>}</div>
        </div>
        <div style={{marginTop:16,paddingTop:12,borderTop:"1px solid #e6ecea",display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}><strong style={{fontSize:13}}>الصفحات المحفوظة: {p.page_count||0}</strong><details style={{width:"100%"}}><summary style={{cursor:"pointer",fontWeight:700,color:"#087e80",padding:"10px 0"}}>عرض أكواد التصميم والبيانات المنظمة</summary><pre dir="ltr" style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",textAlign:"left",maxHeight:360,overflow:"auto",background:"#101923",color:"#d7f4e9",padding:14,borderRadius:10,fontSize:11,lineHeight:1.6}}>{p.design_code||"{\"pages\":[]}"}</pre></details></div>
      </article>)}
      {!plans.length&&!busy&&<section className="panel" style={{textAlign:"center",padding:30,color:"#8da5a1"}}>لا توجد مشاريع مسجلة حتى الآن.</section>}
    </div>
  </main>;
}
