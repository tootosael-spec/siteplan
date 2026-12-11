"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../lib/supabase-browser";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState("جارٍ إكمال تسجيل الدخول...");

  useEffect(() => {
    let active = true;
    async function finish() {
      try {
        const supabase = getSupabaseBrowserClient();
        const code = new URLSearchParams(window.location.search).get("code");
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session) throw error || new Error("لم يكتمل تسجيل الدخول");
        if (active) {
          setMessage("تم تسجيل الدخول. جارٍ فتح المتجر...");
          router.replace("/order");
        }
      } catch {
        router.replace("/?login=failed");
      }
    }
    finish();
    return () => { active = false; };
  }, [router]);

  return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f7faf8] px-5">
    <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
      <h1 className="mt-4 text-xl font-black">Dzrt Time</h1>
      <p className="mt-2 text-sm text-gray-600">{message}</p>
    </div>
  </main>;
}
