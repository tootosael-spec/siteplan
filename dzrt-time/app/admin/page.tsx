"use client";

import { useCallback, useEffect, useState } from "react";

type Data = {
  shops: any[]; inventory: any[]; orders: any[]; reports: any[];
  commissions: any[]; products: any[]; accessRequests: any[];
};

const money = (n: number) => Number(n || 0).toFixed(2) + " ر.س";
const date = (v: string) => new Date(v).toLocaleString("ar-SA", { dateStyle: "short", timeStyle: "short" });

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<"orders" | "stock" | "reports">("orders");
  const [shopName, setShopName] = useState("");
  const [shopPhone, setShopPhone] = useState("");
  const [shopCity, setShopCity] = useState("شرورة");

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/data", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "تعذر تحميل البيانات");
    setData(result);
  }, []);

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async response => {
        setAuthenticated(response.ok);
        if (response.ok) await load();
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setChecking(false));
  }, [load]);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "رمز الإدارة غير صحيح");
      setAuthenticated(true); setPin(""); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ"); }
    finally { setBusy(false); }
  }

  async function action(body: any, success: string) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/data", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر تنفيذ العملية");
      setNotice(success); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ"); }
    finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false); setData(null);
  }

  if (checking) return <main dir="rtl" className="min-h-screen grid place-items-center p-6">جارٍ التحقق من الجلسة...</main>;

  return <main dir="rtl" className="min-h-screen bg-[#f5f8f6] px-3 py-5 sm:px-6">
    <div className="mx-auto max-w-6xl">
      <header className="flex items-center justify-between gap-3 rounded-3xl bg-[#123b2b] p-5 text-white shadow">
        <div><p className="text-sm text-emerald-200">Dzrt Time · شرورة</p><h1 className="mt-1 text-2xl font-black">لوحة الإدارة</h1><p className="mt-1 text-xs text-emerald-100">إدارة الطلبات والمخزون والتقارير</p></div>
        {authenticated && <button onClick={logout} className="rounded-xl border border-white/30 px-4 py-2 text-sm">خروج</button>}
      </header>

      {!authenticated ? <form onSubmit={login} className="mx-auto mt-6 max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <label htmlFor="pin" className="block font-bold">رمز الإدارة المكوّن من 6 أرقام</label>
        <input id="pin" type="password" inputMode="numeric" autoComplete="current-password" pattern="[0-9]{6}" maxLength={6} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0,6))} className="w-full rounded-xl border p-4 text-center text-2xl tracking-[.5em]" placeholder="••••••" required />
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy || pin.length !== 6} className="w-full rounded-xl bg-[#14543d] p-4 font-bold text-white disabled:opacity-50">{busy ? "جارٍ التحقق..." : "دخول الإدارة"}</button>
      </form> : <>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
        {!data ? <div className="mt-6 rounded-2xl bg-white p-6">جارٍ تحميل بيانات الإدارة...</div> : <>
          <section className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">إجمالي الحجوزات</p><strong className="mt-1 block text-2xl">{data.orders.length}</strong></div>
            <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">حجوزات بانتظار التسليم</p><strong className="mt-1 block text-2xl">{data.orders.filter(o=>o.status==="RESERVED").length}</strong></div>
            <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">مدى المؤكد</p><strong className="mt-1 block text-lg">{money(data.orders.filter(o=>o.payment_method==="MADA"&&o.payment_status==="VERIFIED").reduce((s,o)=>s+Number(o.total),0))}</strong></div>
            <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">الكاش المؤكد</p><strong className="mt-1 block text-lg">{money(data.orders.filter(o=>o.payment_method==="CASH"&&o.payment_status==="VERIFIED").reduce((s,o)=>s+Number(o.total),0))}</strong></div>
          </section>

          <nav className="mt-5 grid grid-cols-3 gap-2">
            {([{id:"orders",label:"الطلبات"},{id:"stock",label:"المخزون"},{id:"reports",label:"تقارير الكاش"}] as const).map(item=><button key={item.id} onClick={()=>setTab(item.id)} className={"rounded-xl px-3 py-3 text-sm font-bold "+(tab===item.id?"bg-[#14543d] text-white":"bg-white text-gray-700")}>{item.label}</button>)}
          </nav>

          {tab==="orders" && <section className="mt-4 space-y-3">
            {data.orders.length===0 && <div className="rounded-2xl bg-white p-6 text-center text-gray-500">لا توجد طلبات حتى الآن</div>}
            {data.orders.map(order=><article key={order.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3"><div><strong className="text-lg">#{order.order_code}</strong><p className="mt-1 text-sm text-gray-500">حجز بدون بيانات شخصية</p><p className="mt-1 text-xs text-gray-500">{data.shops.find(s=>s.id===order.shop_id)?.name || "—"} · {date(order.created_at)}</p></div><span className={"rounded-full px-3 py-1 text-xs "+(order.status==="SOLD"?"bg-emerald-100 text-emerald-800":"bg-amber-100 text-amber-800")}>{order.status==="SOLD"?"تم البيع":order.status==="RESERVED"?"محجوز":order.status==="EXPIRED"?"منتهي":"ملغي"}</span></div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm"><span>{order.payment_method==="MADA"?"مدى":"كاش"} · {money(order.total)}</span><span className="text-gray-500">{order.payment_status==="VERIFIED"?"الدفع مؤكد":order.payment_status==="REPORTED"?"تم الإبلاغ":"بانتظار التأكيد"}</span></div>
              {order.status==="RESERVED" && <button disabled={busy} onClick={()=>{const note=window.prompt(order.payment_method==="MADA"?"أدخل مرجع إيصال مدى أو وصف التحقق من جهاز المحل:":"أدخل مرجع تقرير الكاش أو ملاحظة التأكيد:"); if(note && note.trim().length>=4) action({action:"confirm_sale",order_id:order.id,confirmation_note:note.trim()},"تم تأكيد البيع والدفع.");}} className="mt-3 w-full rounded-xl bg-[#14543d] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">تأكيد البيع والدفع بعد التحقق بالمحل</button>}
            </article>)}
          </section>}

          {tab==="stock" && <section className="mt-4 space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm"><h2 className="font-black">إضافة محل جديد</h2><div className="mt-3 grid gap-2"><input value={shopName} onChange={e=>setShopName(e.target.value)} placeholder="اسم المحل" className="rounded-xl border p-3" /><input value={shopPhone} onChange={e=>setShopPhone(e.target.value)} placeholder="رقم جوال صاحب المحل 05xxxxxxxx" inputMode="tel" dir="ltr" className="rounded-xl border p-3 text-left" /><input value={shopCity} onChange={e=>setShopCity(e.target.value)} placeholder="المدينة" className="rounded-xl border p-3" /><button disabled={busy || shopName.trim().length<2 || shopPhone.trim().length<9} onClick={()=>action({action:"create_shop",name:shopName,phone:shopPhone,city:shopCity},"تم إنشاء المحل وربط رقم جوال صاحبه.").then(()=>{setShopName("");setShopPhone("");})} className="rounded-xl bg-[#14543d] p-3 font-bold text-white disabled:opacity-50">إنشاء المحل</button></div></div>
            {data.accessRequests?.length>0 && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><h2 className="font-black">طلبات ربط حسابات المحلات</h2>{data.accessRequests.map((request:any)=><div key={request.id} className="mt-3 rounded-xl bg-white p-3"><p className="font-bold">{request.dzrt_shops?.name || "محل"}</p><p className="mt-1 text-sm text-gray-600">رقم الجوال: {request.phone}</p><div className="mt-3 grid grid-cols-2 gap-2"><button disabled={busy} onClick={()=>action({action:"review_shop_access",request_id:request.id,decision:"APPROVED"},"تم اعتماد الحساب وربطه بالمحل.")} className="rounded-lg bg-emerald-700 p-2 text-sm font-bold text-white">اعتماد</button><button disabled={busy} onClick={()=>action({action:"review_shop_access",request_id:request.id,decision:"REJECTED"},"تم رفض طلب الربط.")} className="rounded-lg border border-red-300 p-2 text-sm font-bold text-red-700">رفض</button></div></div>)}</div>}
            {data.shops.map(shop=><article key={shop.id} className="rounded-2xl bg-white p-4 shadow-sm"><h2 className="font-black">{shop.name}</h2><p className="text-xs text-gray-500">{shop.city}</p><div className="mt-2 flex items-center justify-between gap-2 border-t pt-2"><span className="text-xs text-gray-500">جوال المالك: {shop.owner_phone || "غير مسجل"}</span><button onClick={()=>{const phone=window.prompt("رقم جوال صاحب المحل:",shop.owner_phone||"");if(phone!==null) action({action:"set_shop_phone",shop_id:shop.id,phone},"تم حفظ رقم جوال صاحب المحل.");}} className="rounded-lg border px-3 py-2 text-xs font-bold">تعديل الرقم</button></div>
              {data.inventory.filter(i=>i.shop_id===shop.id).map(item=><div key={item.id} className="mt-3 flex items-center justify-between gap-3 border-t pt-3"><div><p className="font-bold">{data.products.find(p=>p.id===item.product_id)?.name || "المنتج"}</p><p className="text-xs text-gray-500">المتوفر حالياً: {item.quantity}</p></div><button onClick={()=>{const raw=window.prompt("أدخل الكمية الجديدة:",String(item.quantity)); if(raw!==null && /^\d+$/.test(raw)) action({action:"update_inventory",inventory_id:item.id,quantity:Number(raw)},"تم تحديث المخزون.");}} className="rounded-xl border border-[#14543d] px-4 py-2 text-sm font-bold text-[#14543d]">تعديل الكمية</button></div>)}
            </article>)}
          </section>}

          {tab==="reports" && <section className="mt-4 space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm"><h2 className="font-black">إضافة تقرير كاش من المحل</h2><p className="mt-1 text-xs text-gray-500">أدخل عدد مبيعات الكاش التي أبلغ عنها المحل. لن تُحتسب مؤكدة حتى تعتمدها الإدارة.</p>
              {data.shops.map(shop=><div key={shop.id} className="mt-3 flex items-center justify-between gap-2 border-t pt-3"><span className="text-sm font-bold">{shop.name}</span><button onClick={()=>{const raw=window.prompt("عدد مبيعات الكاش المبلّغ عنها اليوم:","0"); if(raw!==null && /^\d+$/.test(raw)) action({action:"create_cash_report",shop_id:shop.id,cash_units:Number(raw),report_date:new Date().toISOString().slice(0,10)},"تم تسجيل التقرير بانتظار الاعتماد.");}} className="rounded-xl bg-[#14543d] px-3 py-2 text-xs font-bold text-white">إضافة تقرير</button></div>)}
            </div>
            {data.reports.map(report=><article key={report.id} className="rounded-2xl bg-white p-4 shadow-sm"><div className="flex justify-between gap-2"><strong>{data.shops.find(s=>s.id===report.shop_id)?.name}</strong><span className="text-xs text-gray-500">{report.report_date}</span></div><p className="mt-2 text-sm">المبلغ عنه: {report.cash_units} عملية · المؤكد: {report.confirmed_units ?? "—"}</p><p className="mt-1 text-xs text-gray-500">{report.status==="CONFIRMED"?"معتمد":report.status==="REJECTED"?"مرفوض":"بانتظار الاعتماد"}</p>
              {report.status==="PENDING" && <button onClick={()=>{const raw=window.prompt("أدخل العدد الذي تم التحقق منه فعلياً:",String(report.cash_units)); if(raw!==null && /^\d+$/.test(raw)) action({action:"confirm_cash_report",report_id:report.id,confirmed_units:Number(raw)},"تم اعتماد تقرير الكاش.");}} className="mt-3 w-full rounded-xl border border-[#14543d] p-2 text-sm font-bold text-[#14543d]">اعتماد التقرير</button>}
            </article>)}
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">عمولات المحلات لم تُحتسب بعد؛ لأن معدل عمولة الكاش والمدى يحتاج تأكيداً منك قبل اعتماد أي مبالغ أو تسجيل دفعة.</div>
          </section>}
          <button onClick={()=>load().catch(e=>setError(e.message))} className="mt-5 w-full rounded-xl border bg-white p-3 text-sm font-bold">تحديث البيانات</button>
        </>}
      </>}
    </div>
  </main>;
}
