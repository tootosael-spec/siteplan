"use client";
import { useMemo, useState } from "react";

const groups = [
  {id:"home",name:"الرئيسية",icon:"⌂",count:50},
  {id:"products",name:"المنتجات",icon:"▦",count:50},
  {id:"product",name:"تفاصيل المنتج",icon:"◇",count:50},
  {id:"cart",name:"السلة",icon:"🛒",count:50},
  {id:"checkout",name:"الدفع",icon:"▣",count:50},
  {id:"login",name:"تسجيل الدخول",icon:"↪",count:50},
  {id:"dashboard",name:"لوحة الإدارة",icon:"▤",count:50},
  {id:"about",name:"من نحن",icon:"◎",count:50},
];
const designs = [
  {id:1,name:"متجر minimal",style:"بسيط وأنيق",colors:["#172554","#dbeafe"],kind:"home",layout:"minimal"},
  {id:2,name:"متجر editorial",style:"تحريري فاخر",colors:["#292524","#f5f5f4"],kind:"home",layout:"editorial"},
  {id:3,name:"متجر fresh",style:"حيوي وعصري",colors:["#166534","#dcfce7"],kind:"home",layout:"fresh"},
  {id:4,name:"واجهة bold",style:"جريء وواضح",colors:["#7c2d12","#ffedd5"],kind:"home",layout:"bold"},
  {id:5,name:"كتالوج grid",style:"شبكة منتجات",colors:["#334155","#e2e8f0"],kind:"products",layout:"grid"},
  {id:6,name:"كتالوج cards",style:"بطاقات ناعمة",colors:["#6d28d9","#ede9fe"],kind:"products",layout:"cards"},
  {id:7,name:"تفاصيل split",style:"صورة ومعلومات",colors:["#0f766e","#ccfbf1"],kind:"product",layout:"split"},
  {id:8,name:"تفاصيل gallery",style:"معرض صور",colors:["#9a3412","#ffedd5"],kind:"product",layout:"gallery"},
  {id:9,name:"سلة clean",style:"مساحة بيضاء",colors:["#1e293b","#f1f5f9"],kind:"cart",layout:"clean"},
  {id:10,name:"دفع خطوة واحدة",style:"نموذج مختصر",colors:["#1d4ed8","#dbeafe"],kind:"checkout",layout:"one"},
  {id:11,name:"دخول centered",style:"تركيز على الدخول",colors:["#4338ca","#e0e7ff"],kind:"login",layout:"center"},
  {id:12,name:"إدارة analytics",style:"لوحة مؤشرات",colors:["#0f172a","#e2e8f0"],kind:"dashboard",layout:"analytics"},
];
function codeFor(d:any){return `// Template Studio — ${d.name}
export default function Page() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="border-b p-6 flex justify-between">
        <strong>متجري</strong>
        <nav className="flex gap-5"><a href="/">الرئيسية</a><a href="/products">المنتجات</a><a href="/cart">السلة</a></nav>
      </header>
      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-sm text-slate-500">تصميم: ${d.style}</p>
        <h1 className="text-4xl font-bold">اكتشف مجموعتنا الجديدة</h1>
        <p className="mt-4 text-slate-600">تجربة تسوق بسيطة وسريعة.</p>
        <button className="mt-8 rounded-xl bg-slate-900 px-6 py-3 text-white">تسوق الآن</button>
      </section>
    </main>
  );
}`;}
export default function Home(){
 const [active,setActive]=useState("home");
 const [selected,setSelected]=useState(1);
 const [tab,setTab]=useState("tsx");
 const [search,setSearch]=useState("");
 const chosen=designs.find(d=>d.id===selected)||designs[0];
 const visible=useMemo(()=>designs.filter(d=>d.kind===active && (d.name.includes(search)||d.style.includes(search))),[active,search]);
 const code=codeFor(chosen);
 const copy=()=>{if(typeof navigator!=="undefined") navigator.clipboard?.writeText(code);};
 const download=()=>{const blob=new Blob([code],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="page.tsx";a.click();URL.revokeObjectURL(url);};
 return <main className="min-h-screen bg-[#f7f8fa] text-slate-900" dir="rtl">
  <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
   <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-3">
    <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-xl font-black text-white">T</div><div><div className="font-black tracking-tight">Template Studio</div><div className="text-xs text-slate-500">ورشة تصميم وتوليد الأكواد</div></div></div>
    <div className="hidden items-center gap-2 text-xs text-slate-500 md:flex"><span className="rounded-full bg-emerald-50 px-3 py-1.5 font-bold text-emerald-700">مساحة العمل الشخصية</span><span>الإصدار الأولي</span></div>
    <button onClick={download} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white">تنزيل الكود ↓</button>
   </div>
  </header>
  <div className="mx-auto grid max-w-[1500px] gap-5 p-4 md:grid-cols-[220px_minmax(0,1fr)] md:p-6">
   <aside className="rounded-2xl border border-slate-200 bg-white p-4">
    <div className="mb-3 text-xs font-black text-slate-400">مساحة العمل</div>
    <button className="mb-5 flex w-full items-center gap-3 rounded-xl bg-slate-950 px-3 py-3 text-right text-sm font-bold text-white"><span>▦</span> مكتبة القوالب</button>
    <div className="mb-3 text-xs font-black text-slate-400">أنواع الصفحات</div>
    <div className="grid grid-cols-2 gap-2 md:grid-cols-1">{groups.map(g=><button key={g.id} onClick={()=>{setActive(g.id);const first=designs.find(d=>d.kind===g.id);if(first)setSelected(first.id);}} className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm ${active===g.id?"bg-blue-50 font-bold text-blue-800 ring-1 ring-blue-100":"text-slate-600 hover:bg-slate-50"}`}><span>{g.icon}　{g.name}</span><span className="text-[10px] text-slate-400">{g.count}</span></button>)}</div>
    <div className="mt-6 rounded-xl bg-slate-50 p-3"><div className="text-xs font-bold">ملاحظة التطوير</div><p className="mt-1 text-xs leading-6 text-slate-500">القوالب مرتبطة بنوع الصفحة، ويمكن توسيع المكتبة وإضافة تقنيات التصدير تدريجياً.</p></div>
   </aside>
   <section className="min-w-0 space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><div className="text-sm font-bold text-blue-700">مكتبة التصاميم / {groups.find(g=>g.id===active)?.name}</div><h1 className="mt-1 text-2xl font-black md:text-3xl">اختر القالب الذي يناسب مشروعك</h1><p className="mt-2 text-sm text-slate-500">اختر تصميماً، عاينه، ثم استخرج ملف الصفحة.</p></div><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث عن تصميم..." className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 md:w-64"/></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visible.map(d=><button key={d.id} onClick={()=>setSelected(d.id)} className={`overflow-hidden rounded-2xl border bg-white text-right transition hover:-translate-y-0.5 hover:shadow-lg ${selected===d.id?"border-blue-500 ring-2 ring-blue-100":"border-slate-200"}`}>
      <div className="h-44 p-4" style={{background:d.colors[1]}}><div className="h-full overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm"><div className="flex h-7 items-center gap-1 border-b px-3"><i className="h-1.5 w-1.5 rounded-full bg-red-300"/><i className="h-1.5 w-1.5 rounded-full bg-yellow-300"/><i className="h-1.5 w-1.5 rounded-full bg-green-300"/><span className="mr-auto text-[7px] text-slate-400">preview.store</span></div><div className="p-3"><div className="mb-3 flex justify-between text-[8px] font-bold"><span>متجري</span><span>الرئيسية　 المنتجات　 السلة</span></div><div className="grid grid-cols-2 gap-2"><div className="space-y-2 pt-2"><div className="h-2 w-4/5 rounded" style={{background:d.colors[0]}}/><div className="h-1.5 w-full rounded bg-slate-200"/><div className="h-1.5 w-3/4 rounded bg-slate-200"/><div className="mt-3 h-5 w-16 rounded" style={{background:d.colors[0]}}/></div><div className="rounded-lg" style={{background:d.colors[1]}}><div className="m-3 h-14 rounded" style={{background:d.colors[0],opacity:.16}}/></div></div><div className="mt-3 grid grid-cols-3 gap-2">{[1,2,3].map(n=><div key={n} className="h-7 rounded bg-slate-100"/>)}</div></div></div></div>
      <div className="flex items-center justify-between p-4"><div><div className="font-bold">{d.name}</div><div className="mt-1 text-xs text-slate-500">{d.style}</div></div><span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${selected===d.id?"bg-blue-600 text-white":"bg-slate-100 text-slate-600"}`}>{selected===d.id?"محدد":"اختيار"}</span></div>
     </button>)}</div>
    {visible.length===0&&<div className="rounded-2xl border border-dashed p-10 text-center text-slate-500">لا توجد نتائج مطابقة في هذه المجموعة حالياً.</div>}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
     <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4"><div><div className="text-xs font-bold text-blue-700">معاينة واستخراج</div><h2 className="mt-1 font-black">القالب المحدد: {chosen.name}</h2></div><div className="flex gap-2"><button onClick={()=>setTab("tsx")} className={`rounded-lg px-3 py-2 text-xs font-bold ${tab==="tsx"?"bg-slate-900 text-white":"bg-slate-100"}`}>React / TSX</button><button onClick={()=>setTab("css")} className={`rounded-lg px-3 py-2 text-xs font-bold ${tab==="css"?"bg-slate-900 text-white":"bg-slate-100"}`}>CSS</button></div></div>
     <div className="grid lg:grid-cols-2"><div className="border-b p-5 lg:border-b-0 lg:border-l"><div className="mb-3 text-xs font-bold text-slate-500">معاينة مرئية</div><div className="min-h-64 rounded-xl border p-5" style={{background:chosen.colors[1]}}><div className="rounded-lg bg-white p-4 shadow-sm"><div className="flex justify-between border-b pb-3 text-xs font-bold"><span>متجري</span><span>الرئيسية　 المنتجات　 السلة</span></div><div className="py-9"><div className="mb-2 text-xs text-slate-500">{chosen.style}</div><div className="text-2xl font-black">اكتشف مجموعتنا الجديدة</div><p className="mt-2 text-xs text-slate-500">تجربة تسوق بسيطة وسريعة.</p><button className="mt-5 rounded-lg px-4 py-2 text-xs font-bold text-white" style={{background:chosen.colors[0]}}>تسوق الآن</button></div></div></div></div>
      <div className="min-w-0 bg-[#111827] p-4 text-slate-100"><div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold text-slate-300">{tab==="tsx"?"page.tsx":"page.css"}</span><button onClick={copy} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs">نسخ الكود</button></div><pre className="max-h-72 overflow-auto whitespace-pre-wrap text-left text-xs leading-6" dir="ltr">{tab==="tsx"?code:`/* Add your page styles here */\n.page {\n  min-height: 100vh;\n  background: ${chosen.colors[1]};\n  color: ${chosen.colors[0]};\n}\n`}</pre></div>
     </div>
     <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-slate-50 px-4 py-3"><p className="text-xs text-slate-500">نسخة تأسيسية: التصدير الحالي ينزّل ملف TSX للصفحة المختارة.</p><button onClick={download} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white">تنزيل page.tsx</button></div>
    </div>
   </section>
  </div>
 </main>;
}
