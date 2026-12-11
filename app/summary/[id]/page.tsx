"use client";

import { useEffect, useMemo, useState } from "react";
import type { StoreBlock } from "@/components/blocks/types";

type StoreDraft = {
  storeName: string;
  storeType: string;
  whatsapp: string;
  logo: string;
  template: string;
};
type StoreData = { draft: StoreDraft; blocks: StoreBlock[]; exportedAt?: string };
const typeNames: Record<string, string> = {
  perfume: "عطور", clothes: "ملابس", food: "أطعمة ومشروبات", general: "متجر عام", other: "أخرى",
};
const templateNames: Record<string, string> = {
  luxury: "الفاخر (LUXURY)", modern: "العصري (MODERN)", fast: "السريع (FAST)",
};
const blockNames: Record<string, string> = {
  hero: "الواجهة الرئيسية", categories: "التصنيفات", products: "المنتجات",
  discount: "بانر الخصم", reviews: "آراء العملاء", whyUs: "لماذا نحن",
};

export default function StoreSummaryPage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<StoreData | null>(null);
  const [status, setStatus] = useState("جارٍ تحميل بيانات المتجر…");
  const [copied, setCopied] = useState(false);
  const json = useMemo(() => data ? JSON.stringify({ storeId: params.id, ...data }, null, 2) : "", [data, params.id]);
  const readable = useMemo(() => {
    if (!data) return "";
    const { draft, blocks } = data;
    return [
      `ملخص متجر: ${draft.storeName || "متجر جديد"}`,
      `معرّف المتجر: ${params.id}`,
      `نوع النشاط: ${typeNames[draft.storeType] || draft.storeType}`,
      `رقم واتساب الطلبات: ${draft.whatsapp || "غير محدد"}`,
      `القالب المختار: ${templateNames[draft.template] || draft.template}`,
      `عدد الأقسام: ${blocks.length}`,
      "",
      "ترتيب الأقسام ومحتواها:",
      ...blocks.map((block, index) => [
        `${index + 1}. ${blockNames[block.type] || block.type}`,
        `   العنوان: ${block.title}`,
        `   الوصف: ${block.text}`,
        `   نص الزر: ${block.buttonText}`,
        `   صورة مرفقة: ${block.image ? "نعم" : "لا"}`,
      ].join("\n")),
      "",
      "ملاحظة التنفيذ: هذا الملخص مستقل عن قاعدة البيانات. يمكن استخدام ملف JSON والصور المضمّنة لبناء نسخة متجر ثابتة لا تحتاج إلى Supabase وقت التشغيل.",
    ].join("\n");
  }, [data, params.id]);

  useEffect(() => {
    let active = true;
    async function load() {
      const key = `matjari-draft-${params.id}`;
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          const draft = parsed.draft ?? parsed;
          if (draft && Array.isArray(parsed.blocks)) {
            if (active) { setData({ draft, blocks: parsed.blocks }); setStatus("تم تحميل المسودة المحفوظة على هذا الجهاز."); }
            return;
          }
        }
      } catch { /* Try the shared database if the local draft is unavailable. */ }

      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && anon) {
        try {
          const response = await fetch(`${url}/rest/v1/stores?id=eq.${encodeURIComponent(params.id)}&select=data_json`, {
            headers: { apikey: anon, Authorization: `Bearer ${anon}` },
            cache: "no-store",
          });
          if (!response.ok) throw new Error(`تعذر قراءة المتجر من قاعدة البيانات (${response.status}).`);
          const rows = await response.json();
          if (rows[0]?.data_json && active) {
            setData(rows[0].data_json);
            setStatus("تم تحميل المتجر من قاعدة البيانات.");
            return;
          }
        } catch (error) {
          if (active) setStatus(error instanceof Error ? error.message : "تعذر تحميل بيانات المتجر.");
          return;
        }
      }
      if (active) setStatus("لم نعثر على بيانات لهذا الرابط على الجهاز أو في قاعدة البيانات.");
    }
    load();
    return () => { active = false; };
  }, [params.id]);

  function downloadJson() {
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `matjari-${params.id}.json`; a.click();
    URL.revokeObjectURL(url);
  }
  async function copyText(value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }
  async function saveToDatabase() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon || !data) { setStatus("الحفظ السحابي غير مفعّل. يمكنك تنزيل JSON والاحتفاظ به محلياً."); return; }
    setStatus("جارٍ حفظ المتجر في قاعدة البيانات…");
    try {
      const response = await fetch(`${url}/rest/v1/stores?on_conflict=id`, {
        method: "POST",
        headers: {
          apikey: anon, Authorization: `Bearer ${anon}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({
          id: params.id,
          store_name: data.draft.storeName,
          template: data.draft.template,
          data_json: data,
        }),
      });
      if (!response.ok) throw new Error(`فشل الحفظ السحابي (${response.status}).`);
      setStatus("تم حفظ نسخة المتجر في Supabase، مع بقاء ملف JSON قابلاً للتشغيل المستقل.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "تعذر الحفظ السحابي.");
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-bold text-indigo-600">MATJARI · STORE SUMMARY</p><h1 className="mt-1 text-2xl font-black">ملخص المتجر</h1><p className="mt-1 text-xs text-slate-500">الرابط الخاص: {params.id}</p></div>
          <a href={`/editor/${encodeURIComponent(params.id)}`} className="rounded-xl border bg-white px-4 py-2 text-sm font-bold">العودة للمحرر</a>
        </header>
        <div className="mb-5 rounded-2xl border bg-white p-4 text-sm text-slate-600">{status}</div>
        {data ? <>
          <section className="mb-5 rounded-2xl border bg-white p-5">
            <h2 className="text-lg font-black">{data.draft.storeName || "متجر جديد"}</h2>
            <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <p>النشاط: <b>{typeNames[data.draft.storeType] || data.draft.storeType}</b></p>
              <p>القالب: <b>{templateNames[data.draft.template] || data.draft.template}</b></p>
              <p>واتساب: <b dir="ltr">{data.draft.whatsapp}</b></p>
              <p>الأقسام: <b>{data.blocks.length}</b></p>
            </div>
          </section>
          <section className="mb-5 rounded-2xl border bg-white p-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-black">ترتيب الأقسام</h2><span className="text-xs text-slate-400">{data.blocks.length} قسم</span></div>
            <ol className="space-y-2">{data.blocks.map((block, index) => <li key={block.id} className="rounded-xl bg-slate-50 p-3"><b>{index + 1}. {blockNames[block.type] || block.type}</b><p className="mt-1 text-sm text-slate-600">{block.title} — {block.text}</p></li>)}</ol>
          </section>
          <section className="mb-5 rounded-2xl border bg-white p-5">
            <h2 className="mb-3 font-black">الملخص العربي الجاهز للتنفيذ</h2>
            <pre className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-xs leading-7">{readable}</pre>
            <button onClick={() => copyText(readable)} className="mt-3 rounded-xl border px-4 py-2 text-sm font-bold">{copied ? "تم النسخ ✓" : "نسخ الملخص العربي"}</button>
          </section>
          <section className="rounded-2xl border bg-white p-5">
            <h2 className="mb-3 font-black">ملف JSON الكامل</h2>
            <pre dir="ltr" className="max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 text-left text-[11px] leading-5 text-emerald-200">{json}</pre>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={downloadJson} className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white">تنزيل JSON</button>
              <button onClick={() => copyText(json)} className="rounded-xl border px-4 py-3 text-sm font-bold">نسخ JSON</button>
              <button onClick={saveToDatabase} className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700">حفظ نسخة في قاعدة البيانات</button>
            </div>
          </section>
        </> : <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-sm text-slate-500">لا توجد بيانات معروضة. افتح رابط المحرر على نفس الجهاز أو فعّل ربط Supabase لاسترجاع المتجر من جهاز آخر.</div>}
        <p className="mt-6 text-center text-xs leading-6 text-slate-400">النسخة النهائية يمكن تصديرها كملفات ثابتة؛ لا ينبغي أن تعتمد على Supabase عند تشغيلها للزبائن.</p>
      </div>
    </main>
  );
}
