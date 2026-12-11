"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => setAuthenticated(response.ok))
      .catch(() => setAuthenticated(false))
      .finally(() => setChecking(false));
  }, []);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تسجيل الدخول");
      setAuthenticated(true);
      setPin("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  }

  if (checking) {
    return <main className="flex min-h-screen items-center justify-center p-6">جارٍ التحقق من الجلسة...</main>;
  }

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-10">
      <section className="mx-auto max-w-md">
        <div className="rounded-3xl bg-[#123b2b] p-6 text-white shadow-xl">
          <p className="text-sm text-emerald-200">Dzrt Time · شرورة</p>
          <h1 className="mt-2 text-2xl font-black">لوحة الإدارة</h1>
          <p className="mt-2 text-sm text-emerald-100">دخول خاص بالمشرف فقط</p>
        </div>

        {!authenticated ? (
          <form onSubmit={login} className="mt-5 space-y-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <label htmlFor="pin" className="block text-sm font-bold">رمز الإدارة المكوّن من 6 أرقام</label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              pattern="[0-9]{6}"
              maxLength={6}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 6))}
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-4 text-center text-2xl tracking-[0.5em] outline-none focus:border-emerald-800"
              placeholder="••••••"
            />
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button disabled={busy || pin.length !== 6} className="w-full rounded-xl bg-[#14543d] px-5 py-4 font-black text-white disabled:bg-gray-300">
              {busy ? "جارٍ التحقق..." : "دخول الإدارة"}
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
              <strong className="block">تم التحقق من هويتك الإدارية</strong>
              <span className="mt-1 block text-sm">جلسة آمنة صالحة لمدة 8 ساعات على هذا المتصفح.</span>
            </div>
            <p className="text-sm leading-7 text-gray-600">تم تجهيز بوابة الدخول المحمية. ربط إدارة الطلبات والمخزون والتقارير يحتاج تفعيل واجهات الإدارة على الخادم قبل إظهار أي بيانات.</p>
            <button onClick={logout} className="w-full rounded-xl border border-gray-200 px-5 py-3 font-bold">تسجيل الخروج</button>
          </div>
        )}
      </section>
    </main>
  );
}
