"use client";

import { useState } from "react";

export default function MatjariStartPage() {
  const [link, setLink] = useState("");
  function createLink() {
    const id = crypto.randomUUID();
    setLink(`${window.location.origin}/editor/${id}`);
  }
  async function copyLink() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
  }
  return (
    <main dir="rtl" className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <div className="mb-3 text-xs font-black tracking-widest text-indigo-600">MATJARI · STORE BUILDER</div>
        <h1 className="text-3xl font-black">متجري</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">أنشئ رابطاً خاصاً لكل عميل ليبني متجره بنفسه. كل رابط يستخدم معرّفاً مستقلاً، وجميع المتاجر تحفظ في مشروع Supabase واحد.</p>
        <button onClick={createLink} className="mt-7 w-full rounded-2xl bg-indigo-600 px-5 py-4 text-sm font-black text-white shadow-lg shadow-indigo-100">＋ إنشاء رابط متجر جديد</button>
        {link && <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-bold text-emerald-800">تم إنشاء رابط العميل</p>
          <p dir="ltr" className="mt-2 break-all rounded-xl bg-white p-3 text-xs text-slate-700">{link}</p>
          <div className="mt-3 flex gap-2">
            <button onClick={copyLink} className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white">نسخ الرابط</button>
            <a href={link} className="flex-1 rounded-xl border border-emerald-300 bg-white px-4 py-3 text-center text-xs font-bold text-emerald-800">فتح المحرر</a>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-emerald-800">أرسل الرابط للعميل. سيحتاج إلى الضغط على «حفظ سحابي» بعد إدخال بياناته حتى تتمكن من استرجاع مشروعه من جهاز آخر.</p>
        </div>}
      </section>
    </main>
  );
}
