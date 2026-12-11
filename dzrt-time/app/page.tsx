"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "./lib/supabase-browser";

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/order");
      else setLoading(false);
    }).catch(() => setLoading(false));
  }, [router]);

  async function signIn(provider: "google" | "apple") {
    setBusy(provider);
    setError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin + "/auth/callback" }
      });
      if (authError) throw authError;
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر بدء تسجيل الدخول");
      setBusy("");
    }
  }

  return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f7faf8] px-5 py-10">
    <section className="w-full max-w-md rounded-[2rem] border border-emerald-100 bg-white p-7 shadow-sm">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-emerald-900 text-4xl text-white">D</div>
      <p className="mt-5 text-center text-xs font-bold tracking-[.25em] text-emerald-700">DZRT TIME · SHARURAH</p>
      <h1 className="mt-2 text-center text-3xl font-black text-emerald-950">مرحباً بك</h1>
      <p className="mt-3 text-center text-sm leading-7 text-gray-600">سجّل الدخول لمشاهدة المنتجات واختيار محل الاستلام المناسب لك.</p>
      {loading ? <p className="mt-8 text-center text-sm text-gray-500">جارٍ التحقق من حسابك...</p> : <>
        <button onClick={() => signIn("google")} disabled={!!busy} className="mt-8 w-full rounded-2xl border border-gray-200 px-5 py-4 font-bold text-gray-800 disabled:opacity-50">
          {busy === "google" ? "جارٍ التحويل إلى Google..." : "المتابعة باستخدام Google"}
        </button>
        <button onClick={() => signIn("apple")} disabled={!!busy} className="mt-3 w-full rounded-2xl bg-black px-5 py-4 font-bold text-white disabled:opacity-50">
          {busy === "apple" ? "جارٍ التحويل إلى Apple..." : "المتابعة باستخدام Apple"}
        </button>
      </>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <p className="mt-6 text-center text-xs leading-6 text-gray-500">تسجيل الدخول لا يثبت العمر. يجب أن يكون العميل 18 عاماً أو أكثر، وسيتحقق المحل من العمر عند الاستلام.</p>
    </section>
  </main>;
}
