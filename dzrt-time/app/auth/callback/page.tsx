"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "../../lib/supabase-browser";

const API = process.env.NEXT_PUBLIC_DZRT_API_URL;
const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState("جارٍ التحقق من حساب Google والعمر...");

  useEffect(() => {
    let alive = true;
    async function verify() {
      const supabase = getSupabaseBrowserClient();
      const code = new URLSearchParams(window.location.search).get("code");
      if (!code) {
        router.replace("/order?login=failed");
        return;
      }
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error || !data.session) {
        await supabase.auth.signOut();
        router.replace("/order?login=failed");
        return;
      }
      const session = data.session as Session & { provider_token?: string };
      const googleToken = session.provider_token;
      if (!googleToken) {
        await supabase.auth.signOut();
        router.replace("/age-unavailable");
        return;
      }
      try {
        const response = await fetch(API || "", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: API_KEY || "",
            Authorization: "Bearer " + session.access_token,
            "x-google-access-token": googleToken,
          },
          body: JSON.stringify({ action: "age_check" }),
        });
        const result = await response.json();
        if (!response.ok) {
          await supabase.auth.signOut();
          const text = String(result.error || "");
          router.replace(text.includes("دون 18") ? "/age-blocked" : "/age-unavailable");
          return;
        }
        if (alive) {
          setMessage("تم التحقق بنجاح. جارٍ تحويلك...");
          router.replace("/order?verified=1");
        }
      } catch {
        await supabase.auth.signOut();
        router.replace("/age-unavailable");
      }
    }
    verify();
    return () => { alive = false; };
  }, [router]);

  return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f7faf8] px-5">
    <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-sm">
      <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-dzrt-800" />
      <h1 className="text-xl font-black">Dzrt Time</h1>
      <p className="mt-3 text-sm text-gray-600">{message}</p>
    </div>
  </main>;
}
