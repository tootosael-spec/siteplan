"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "./lib/supabase-browser";

function normalizeSaudiPhone(value: string) {
  const digits = value
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[^0-9]/g, "");

  if (digits.length === 10 && digits.startsWith("05")) {
    return "+966" + digits.slice(1);
  }
  if (digits.length === 9 && digits.startsWith("5")) {
    return "+966" + digits;
  }
  if (digits.length === 12 && digits.startsWith("9665")) {
    return "+" + digits;
  }
  if (digits.length === 14 && digits.startsWith("009665")) {
    return "+" + digits.slice(2);
  }
  return "";
}

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    async function checkSession() {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!alive) return;

        const savedPhone = data.session?.user?.user_metadata?.phone;
        if (data.session && savedPhone) {
          router.replace("/order");
        } else {
          setLoading(false);
        }
      } catch (e) {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "تعذر الاتصال بخدمة تسجيل الدخول.");
        setLoading(false);
      }
    }

    checkSession();
    return () => { alive = false; };
  }, [router]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const normalizedPhone = normalizeSaudiPhone(phone);
    if (!normalizedPhone) {
      setError("أدخل رقم جوال سعودي صحيح يبدأ بـ 05.");
      return;
    }

    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: sessionData } = await supabase.auth.getSession();

      if (sessionData.session) {
        const { error: updateError } = await supabase.auth.updateUser({
          data: { phone: normalizedPhone },
        });
        if (updateError) throw updateError;
      } else {
        const { error: authError } = await supabase.auth.signInAnonymously({
          options: { data: { phone: normalizedPhone } },
        });
        if (authError) {
          if (/anonymous|disabled|not enabled/i.test(authError.message)) {
            throw new Error("يلزم تفعيل تسجيل الدخول المجهول من إعدادات Supabase مرة واحدة.");
          }
          throw authError;
        }
      }
      router.replace("/order");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر تسجيل الدخول، حاول مرة أخرى.");
      setBusy(false);
    }
  }

  return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f7faf8] px-5 py-10">
    <section className="w-full max-w-md rounded-[2rem] border border-emerald-100 bg-white p-7 shadow-sm">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-emerald-900 text-4xl text-white">D</div>
      <p className="mt-5 text-center text-xs font-bold tracking-[.25em] text-emerald-700">DZRT TIME · SHARURAH</p>
      <h1 className="mt-2 text-center text-3xl font-black text-emerald-950">مرحباً بك</h1>
      <p className="mt-3 text-center text-sm leading-7 text-gray-600">أدخل رقم جوالك للمتابعة إلى المتجر.</p>
      {loading ? <p className="mt-8 text-center text-sm text-gray-500">جارٍ التحقق من جلستك...</p> : (
        <form onSubmit={signIn} className="mt-8 space-y-4">
          <label htmlFor="customer-phone" className="block text-sm font-bold text-gray-800">رقم الجوال</label>
          <input
            id="customer-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="05xxxxxxxx"
            maxLength={16}
            required
            className="w-full rounded-2xl border border-gray-200 px-4 py-4 text-left text-lg font-semibold outline-none focus:border-emerald-700"
          />
          <button type="submit" disabled={busy} className="w-full rounded-2xl bg-emerald-900 px-5 py-4 font-bold text-white disabled:opacity-50">
            {busy ? "جارٍ الدخول..." : "دخول"}
          </button>
        </form>
      )}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm leading-6 text-red-700">{error}</p>}
      <p className="mt-6 text-center text-xs leading-6 text-gray-500">لا نطلب الاسم أو رمز تحقق. رقم الجوال للتعريف وربط الطلبات فقط، ولا يثبت ملكية الرقم أو العمر. سيتحقق المحل من العمر عند الاستلام.</p>
    </section>
  </main>;
}
