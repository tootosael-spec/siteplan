"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "../lib/supabase-browser";

type Shop = { id: string; name: string; city: string; quantity: number };
type Catalog = {
  product: { name: string; strength: string; cash_price: number; mada_price: number };
  shops: Shop[];
};
type AuthState = "checking" | "required" | "verified";

const API = process.env.NEXT_PUBLIC_DZRT_API_URL;
const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function apiPost(body: unknown, session: Session) {
  const response = await fetch(API || "", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: API_KEY || "",
      Authorization: "Bearer " + session.access_token,
    },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "تعذر تنفيذ الطلب");
  return data;
}

export default function OrderPage() {
  const router = useRouter();
  const [authState, setAuthState] = useState<AuthState>("checking");
  const [session, setSession] = useState<Session | null>(null);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [shopId, setShopId] = useState("");
  const [payment, setPayment] = useState<"CASH" | "MADA">("CASH");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const supabase = getSupabaseBrowserClient();

    async function checkAccess() {
      try {
        const { data } = await supabase.auth.getSession();
        const current = data.session;
        if (!current) {
          if (alive) setAuthState("required");
          return;
        }
        const result = await apiPost({ action: "age_status" }, current);
        if (alive && result.age_verified === true) {
          setSession(current);
          setAuthState("verified");
        } else {
          await supabase.auth.signOut();
          if (alive) setAuthState("required");
        }
      } catch {
        await supabase.auth.signOut();
        if (alive) {
          setAuthState("required");
          setError("انتهت جلسة الدخول أو تعذر التحقق. سجّل الدخول مجدداً.");
        }
      }
    }

    checkAccess();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (authState !== "verified") return;
    let alive = true;
    fetch(API || "", { cache: "no-store", headers: { apikey: API_KEY || "" } })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "تعذر تحميل المحلات والمخزون");
        return data as Catalog;
      })
      .then((data) => {
        if (!alive) return;
        setCatalog(data);
        const available = data.shops.find((s) => s.quantity > 0);
        if (available) setShopId(available.id);
      })
      .catch(() => alive && setError("تعذر الاتصال بالمخزون حالياً. حاول مرة أخرى لاحقاً."))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [authState]);

  const selectedShop = catalog?.shops.find((s) => s.id === shopId);
  const price = payment === "CASH" ? catalog?.product.cash_price : catalog?.product.mada_price;

  async function signIn() {
    setLoginBusy(true);
    setError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          scopes: "https://www.googleapis.com/auth/profile.agerange.read",
          redirectTo: window.location.origin + "/auth/callback?next=%2Forder",
          queryParams: { access_type: "offline", prompt: "consent" },
        },
      });
      if (authError) throw authError;
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر بدء تسجيل الدخول عبر Google");
      setLoginBusy(false);
    }
  }

  async function logout() {
    await getSupabaseBrowserClient().auth.signOut();
    setSession(null);
    setAuthState("required");
    setCatalog(null);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!session || !catalog || !selectedShop || selectedShop.quantity < 1) {
      setError("نفد المنتج في هذا المحل، اختر المحل الآخر.");
      return;
    }
    setSending(true);
    try {
      const data = await apiPost({ shop_id: shopId, payment_method: payment }, session);
      const order = data.order;
      router.push(
        "/success?code=" + encodeURIComponent(order.order_code) +
        "&shop=" + encodeURIComponent(selectedShop.name) +
        "&payment=" + encodeURIComponent(payment) +
        "&total=" + encodeURIComponent(String(order.total)) +
        "&expires=" + encodeURIComponent(order.reservation_expires_at)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ، حاول مرة أخرى");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-6">
      <div className="mx-auto max-w-lg">
        <Link href="/" className="text-sm font-bold text-dzrt-800">← العودة للمتجر</Link>
        <h1 className="mt-6 text-3xl font-black">احجز للاستلام</h1>
        <p className="mt-2 text-sm leading-6 text-gray-600">الدخول بحساب Google للتحقق من العمر فقط. لا نطلب منك كتابة اسم أو رقم جوال أو رفع وثيقة.</p>

        {authState === "checking" ? (
          <div className="mt-7 rounded-2xl bg-white p-6 text-center text-gray-500">جارٍ التحقق من تسجيل الدخول والعمر...</div>
        ) : authState === "required" ? (
          <section className="mt-7 space-y-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="rounded-2xl bg-dzrt-100 p-5 text-center">
              <div className="text-3xl">18+</div>
              <h2 className="mt-2 text-lg font-black">التحقق من العمر</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">نقرأ الفئة العمرية فقط من حساب Google. لا نطلب أو نحفظ تاريخ الميلاد، ونمنع الدخول إذا كانت الفئة أقل من 18 أو لم توفر Google فئة عمرية.</p>
            </div>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button type="button" onClick={signIn} disabled={loginBusy} className="w-full rounded-2xl bg-dzrt-900 px-5 py-4 font-black text-white disabled:opacity-50">
              {loginBusy ? "جارٍ فتح Google..." : "المتابعة باستخدام Google"}
            </button>
            <p className="text-center text-xs leading-5 text-gray-500">لا يوجد تسجيل عبر Apple في نسخة الموقع الحالية.</p>
          </section>
        ) : loading ? (
          <div className="mt-7 rounded-2xl bg-white p-6 text-center text-gray-500">جارٍ تحميل المخزون...</div>
        ) : !catalog ? (
          <div className="mt-7 rounded-2xl bg-white p-6 text-center text-red-700">{error || "المخزون غير متاح حالياً"}</div>
        ) : (
          <form onSubmit={submit} className="mt-7 space-y-5 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
              <span className="font-bold">تم التحقق من العمر عبر Google</span>
              <button type="button" onClick={logout} className="text-xs underline">تسجيل الخروج</button>
            </div>
            <div className="rounded-2xl bg-dzrt-100 p-4">
              <p className="font-black">{catalog.product.name} · {catalog.product.strength}</p>
              <p className="mt-1 text-sm text-gray-600">سعر نقدي {catalog.product.cash_price} ر.س · مدى {catalog.product.mada_price} ر.س</p>
            </div>

            <fieldset>
              <legend className="mb-3 text-sm font-bold">اختر محل الاستلام</legend>
              <div className="space-y-3">
                {catalog.shops.map((shop) => (
                  <label key={shop.id} className={"flex cursor-pointer items-center gap-3 rounded-xl border p-4 " + (shopId === shop.id ? "border-dzrt-800 bg-dzrt-100" : "border-gray-200") + (shop.quantity < 1 ? " opacity-60" : "")}>
                    <input type="radio" name="shop" value={shop.id} checked={shopId === shop.id} onChange={() => setShopId(shop.id)} disabled={shop.quantity < 1} required className="h-4 w-4 accent-[#14543d]" />
                    <span className="min-w-0 flex-1"><strong className="block">{shop.name}</strong><small className="text-gray-500">{shop.city}</small></span>
                    <span className="text-xs font-bold">{shop.quantity > 0 ? "متوفر" : "نفد"}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-bold">طريقة الدفع داخل المحل</legend>
              <div className="grid grid-cols-2 gap-3">
                <label className={"rounded-xl border p-4 " + (payment === "CASH" ? "border-dzrt-800 bg-dzrt-100" : "border-gray-200")}>
                  <input type="radio" name="payment" checked={payment === "CASH"} onChange={() => setPayment("CASH")} className="ml-2 accent-[#14543d]" />
                  <span className="font-bold">كاش</span><strong className="mt-1 block text-lg">{catalog.product.cash_price} ر.س</strong>
                </label>
                <label className={"rounded-xl border p-4 " + (payment === "MADA" ? "border-dzrt-800 bg-dzrt-100" : "border-gray-200")}>
                  <input type="radio" name="payment" checked={payment === "MADA"} onChange={() => setPayment("MADA")} className="ml-2 accent-[#14543d]" />
                  <span className="font-bold">مدى</span><strong className="mt-1 block text-lg">{catalog.product.mada_price} ر.س</strong>
                </label>
              </div>
            </fieldset>

            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <div className="flex items-center justify-between rounded-xl border border-gray-100 p-4">
              <span className="text-sm text-gray-600">المبلغ عند الاستلام</span>
              <strong className="text-2xl text-dzrt-900">{price} ر.س</strong>
            </div>
            <button type="submit" disabled={sending || !selectedShop || selectedShop.quantity < 1} className="w-full rounded-2xl bg-dzrt-900 px-5 py-4 font-black text-white disabled:cursor-not-allowed disabled:bg-gray-300">
              {sending ? "جارٍ إنشاء الحجز..." : "تأكيد الحجز"}
            </button>
            <p className="text-center text-xs leading-5 text-gray-500">الحجز صالح لمدة 24 ساعة. لا يتم الدفع عبر الموقع، ولا يتم التسليم إلا بعد التحقق من العمر والدفع داخل المحل.</p>
          </form>
        )}
      </div>
    </main>
  );
}
