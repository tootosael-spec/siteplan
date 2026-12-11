"use client";
import { useEffect, useState } from "react";

type Store = { id: string; store_name: string; template: string; created_at: string };
export default function MatjariAdminPage() {
  const [pin, setPin] = useState("");
  const [stores, setStores] = useState<Store[]>([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function loadStores() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/admin/stores", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تحميل المتاجر.");
      setStores(data.stores || []); setLoggedIn(true);
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ."); setLoggedIn(false); }
    finally { setBusy(false); }
  }
  async function login(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const res = await fetch("/api/admin/stores", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تسجيل الدخول.");
      setPin(""); await loadStores();
    } catch (e) { setError(e instanceof Error ? e.message : "حدث خطأ."); setBusy(false); }
  }
  async function logout() {
    await fetch("/api/admin/stores", { method: "DELETE" });
    setLoggedIn(false); setStores([]);
  }
  useEffect(() => {
    fetch("/api/admin/stores", { cache: "no-store" }).then(async r => {
      if (r.ok) { const d = await r.json(); setStores(d.stores || []); setLoggedIn(true); }
    }).catch(() => {});
  }, []);

  return <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
    <div className="mx-auto max-w-5xl">
      <header className="mb-8 flex items-center justify-between gap-3">
        <div><p className="text-xs font-bold text-indigo-600">MATJARI · ADMIN</p><h1 className="text-2xl font-black">إدارة المتاجر</h1><p className="mt-1 text-sm text-slate-500">عرض المتاجر المحفوظة ومراجعة ملخص كل متجر.</p></div>
        {loggedIn && <button onClick={logout} className="rounded-xl border bg-white px-4 py-2 text-sm font-bold">تسجيل الخروج</button>}
      </header>
      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {!loggedIn ? <form onSubmit={login} className="mx-auto max-w-md rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-black">دخول الإدارة</h2><p className="mb-4 text-sm text-slate-500">أدخل رمز الإدارة المعيّن في إعدادات Vercel.</p>
        <input type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={e => setPin(e.target.value)} className="mb-4 w-full rounded-xl border p-3 text-left" placeholder="رمز الإدارة" required />
        <button disabled={busy} className="w-full rounded-xl bg-slate-900 p-3 font-bold text-white disabled:opacity-50">{busy ? "جارٍ التحقق…" : "دخول"}</button>
      </form> : <section className="overflow-hidden rounded-2xl border bg-white">
        <div className="flex items-center justify-between border-b p-4"><h2 className="font-black">المتاجر المسجلة</h2><button onClick={loadStores} disabled={busy} className="rounded-lg border px-3 py-2 text-sm font-bold">تحديث</button></div>
        {busy ? <p className="p-8 text-center text-sm text-slate-500">جارٍ التحميل…</p> : stores.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">لا توجد متاجر محفوظة بعد.</p> : <div className="divide-y">{stores.map(store => <article key={store.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div><h3 className="font-bold">{store.store_name || "متجر بدون اسم"}</h3><p className="mt-1 text-xs text-slate-500">{store.template} · {new Date(store.created_at).toLocaleString("ar-SA")}</p><p className="mt-1 break-all text-[11px] text-slate-400">{store.id}</p></div>
          <div className="flex gap-2"><a href={`/summary/${store.id}`} className="rounded-lg border px-3 py-2 text-sm font-bold">الملخص</a><a href={`/editor/${store.id}`} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-bold text-white">فتح المحرر</a></div>
        </article>)}</div>}
      </section>}
    </div>
  </main>;
}
