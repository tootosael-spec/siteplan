"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type Status = "available" | "limited" | "out_of_stock";
type InventoryItem = { id: string; quantity: number; stock_status: Status; product: { id: string; name: string; strength?: string } | null };
type ShopData = { linked: true; shop: { id: string; name: string; city: string }; inventory: InventoryItem[] } | { linked: false; request: { status: string; created_at: string } | null };

const API = process.env.NEXT_PUBLIC_DZRT_API_URL || "https://ohuzrzdwfvvkmzhsspoq.supabase.co/functions/v1/dzrt-api";
const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
let supabase: SupabaseClient | null = null;
function client() {
  if (!supabase) supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", API_KEY);
  return supabase;
}
const statuses: { value: Status; label: string; color: string }[] = [
  { value: "available", label: "متوفر", color: "border-emerald-500 bg-emerald-50 text-emerald-800" },
  { value: "limited", label: "كمية محدودة", color: "border-amber-500 bg-amber-50 text-amber-800" },
  { value: "out_of_stock", label: "نفدت الكمية", color: "border-red-500 bg-red-50 text-red-800" },
];

export default function ShopPage() {
  const [token, setToken] = useState("");
  const [data, setData] = useState<ShopData | null>(null);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async (accessToken: string) => {
    const response = await fetch(API, { cache: "no-store", headers: { apikey: API_KEY, Authorization: "Bearer " + accessToken } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "تعذر تحميل صفحة المحل");
    setData(result);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (!API || !API_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) throw new Error("إعدادات الاتصال غير مكتملة");
        const auth = client();
        const { data: sessionData } = await auth.auth.getSession();
        let accessToken = sessionData.session?.access_token || "";
        if (!accessToken) {
          const signed = await auth.auth.signInAnonymously();
          if (signed.error) throw signed.error;
          accessToken = signed.data.session?.access_token || "";
        }
        if (!accessToken) throw new Error("تعذر إنشاء جلسة دخول مجهولة");
        if (alive) setToken(accessToken);
        await load(accessToken);
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "حدث خطأ أثناء الدخول");
      } finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [load]);

  async function requestAccess(event: React.FormEvent) {
    event.preventDefault(); setBusy("request"); setError(""); setNotice("");
    try {
      const response = await fetch(API, { method: "POST", headers: { apikey: API_KEY, "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ action: "request_shop_access", phone }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر إرسال الطلب");
      await load(token); setNotice("تم إرسال طلب الربط إلى المدير. انتظر الاعتماد.");
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ"); }
    finally { setBusy(""); }
  }

  async function changeStatus(item: InventoryItem, status: Status) {
    setBusy(item.id); setError(""); setNotice("");
    try {
      const response = await fetch(API, { method: "PATCH", headers: { apikey: API_KEY, "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ action: "update_stock_status", inventory_id: item.id, stock_status: status }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر تحديث الحالة");
      setData(current => current && current.linked ? { ...current, inventory: current.inventory.map(row => row.id === item.id ? { ...row, stock_status: status } : row) } : current);
      setNotice("تم تحديث حالة المنتج وظهرت للمتجر.");
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ"); }
    finally { setBusy(""); }
  }

  return <main dir="rtl" className="min-h-screen bg-white px-4 py-6 text-black">
    <div className="mx-auto max-w-xl">
      <header className="border-b border-gray-100 pb-5">
        <p className="text-xs font-bold tracking-widest text-gray-500">DZRT TIME · SHARURAH</p>
        <h1 className="mt-2 text-2xl font-black">صفحة المحل</h1>
        <p className="mt-1 text-sm text-gray-500">إدارة حالة عرض المنتجات في المتجر</p>
      </header>
      {loading ? <p className="py-16 text-center text-gray-500">جارٍ تجهيز الدخول...</p> : error && !data ? <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : data && !data.linked ? (
        <section className="mt-6 rounded-3xl border border-gray-100 p-5">
          {data.request?.status === "PENDING" ? <>
            <h2 className="text-lg font-black">طلبك بانتظار اعتماد المدير</h2>
            <p className="mt-2 text-sm leading-7 text-gray-600">تم استلام طلب الربط. ستظهر إدارة المخزون بعد اعتماد المدير لحسابك.</p>
          </> : data.request?.status === "REJECTED" ? <>
            <h2 className="text-lg font-black">لم تتم الموافقة على الطلب</h2>
            <p className="mt-2 text-sm text-gray-600">راجع المدير ثم أعد إرسال الطلب.</p>
            <form onSubmit={requestAccess} className="mt-5 space-y-3">
              <input value={phone} onChange={e=>setPhone(e.target.value)} inputMode="tel" placeholder="رقم الجوال المسجل لدى المدير" className="w-full rounded-xl border p-4" required />
              <button disabled={!!busy} className="w-full rounded-xl bg-black p-4 font-bold text-white">إعادة طلب الربط</button>
            </form>
          </> : <>
            <h2 className="text-lg font-black">ربط صفحة المحل</h2>
            <p className="mt-2 text-sm leading-7 text-gray-600">أدخل رقم الجوال الذي سجله المدير لهذا المحل. سيصل طلبك إلى المدير لاعتماده.</p>
            <form onSubmit={requestAccess} className="mt-5 space-y-3">
              <input value={phone} onChange={e=>setPhone(e.target.value)} inputMode="tel" placeholder="05xxxxxxxx" className="w-full rounded-xl border p-4 text-left" dir="ltr" required />
              <button disabled={!!busy || phone.trim().length < 9} className="w-full rounded-xl bg-black p-4 font-bold text-white disabled:opacity-50">{busy ? "جارٍ الإرسال..." : "إرسال طلب الربط"}</button>
            </form>
          </>}
        </section>
      ) : data?.linked ? <>
        <section className="mt-6 rounded-2xl bg-gray-50 p-4">
          <h2 className="text-xl font-black">{data.shop.name}</h2>
          <p className="mt-1 text-sm text-gray-500">{data.shop.city}</p>
        </section>
        <h2 className="mt-7 text-lg font-black">منتجات المحل</h2>
        <p className="mt-1 text-sm text-gray-500">اختر الحالة التي تظهر للعميل. لا تتغير الكمية الفعلية.</p>
        <div className="mt-4 space-y-4">
          {data.inventory.map(item => <article key={item.id} className="rounded-2xl border border-gray-100 p-4">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-gray-200 bg-gray-50 text-2xl font-black">D</div>
              <div><h3 className="font-black">{item.product?.name || "المنتج"}</h3><p className="mt-1 text-xs text-gray-500">{item.product?.strength || ""}</p></div>
            </div>
            <p className="mt-4 text-sm font-bold">حالة المخزون المعروضة</p>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {statuses.map(status => <button key={status.value} disabled={!!busy} onClick={() => changeStatus(item, status.value)} className={"rounded-xl border p-3 text-sm font-bold " + (item.stock_status === status.value ? status.color : "border-gray-200 bg-white text-gray-700")}>{busy === item.id ? "جارٍ الحفظ..." : (item.stock_status === status.value ? "✓ " : "") + status.label}</button>)}
            </div>
          </article>)}
          {data.inventory.length === 0 && <p className="rounded-xl bg-gray-50 p-5 text-center text-gray-500">لا توجد منتجات مرتبطة بالمحل حالياً.</p>}
        </div>
      </> : null}
      {error && data && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      <footer className="mt-10 border-t pt-4 text-center text-xs text-gray-400">DZRT TIME · SHARURAH</footer>
    </div>
  </main>;
}
