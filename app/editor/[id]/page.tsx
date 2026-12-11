"use client";

import { useEffect, useMemo, useState } from "react";

type StoreType = "perfume" | "clothes" | "food" | "general" | "other";
type TemplateId = "luxury" | "modern" | "fast";

type StoreDraft = {
  storeName: string;
  storeType: StoreType;
  whatsapp: string;
  logo: string;
  template: TemplateId;
};

const initialDraft: StoreDraft = {
  storeName: "",
  storeType: "general",
  whatsapp: "",
  logo: "",
  template: "modern",
};

const templates: {
  id: TemplateId;
  name: string;
  english: string;
  description: string;
  accent: string;
  surface: string;
  text: string;
  button: string;
}[] = [
  {
    id: "luxury",
    name: "الفاخر",
    english: "LUXURY",
    description: "ألوان داكنة ومساحات أنيقة وعناوين بارزة",
    accent: "#c9a66b",
    surface: "#171717",
    text: "#f8f3e9",
    button: "#c9a66b",
  },
  {
    id: "modern",
    name: "العصري",
    english: "MODERN",
    description: "تصميم فاتح وصور كبيرة ومساحات مريحة",
    accent: "#6d7df2",
    surface: "#ffffff",
    text: "#20243a",
    button: "#6d7df2",
  },
  {
    id: "fast",
    name: "السريع",
    english: "FAST",
    description: "المنتجات أولاً وزر طلب واضح وسهل",
    accent: "#16865f",
    surface: "#f4f8f5",
    text: "#18352a",
    button: "#16865f",
  },
];

const typeLabels: Record<StoreType, string> = {
  perfume: "عطور",
  clothes: "ملابس",
  food: "أطعمة ومشروبات",
  general: "متجر عام",
  other: "أخرى",
};

export default function MatjariEditorPage({ params }: { params: { id: string } }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [draft, setDraft] = useState<StoreDraft>(initialDraft);
  const [saved, setSaved] = useState(false);
  const [logoError, setLogoError] = useState("");

  const storageKey = useMemo(() => `matjari-draft-${params.id}`, [params.id]);
  const selectedTemplate = templates.find((item) => item.id === draft.template) ?? templates[1];

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setDraft({ ...initialDraft, ...JSON.parse(raw) });
    } catch {
      // Keep the editor usable if an old or malformed local draft exists.
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(draft));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [draft, storageKey]);

  function update<K extends keyof StoreDraft>(key: K, value: StoreDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function uploadLogo(file?: File) {
    setLogoError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLogoError("يرجى اختيار ملف صورة.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setLogoError("حجم الشعار يجب ألا يتجاوز 3 ميجابايت.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update("logo", String(reader.result || ""));
    reader.onerror = () => setLogoError("تعذر قراءة الصورة، حاول مرة أخرى.");
    reader.readAsDataURL(file);
  }

  const canContinue = draft.storeName.trim().length > 1 && draft.whatsapp.trim().length > 5;

  return (
    <main dir="rtl" className="min-h-screen bg-[#f5f6fa] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-900 text-lg font-black text-white">م</div>
            <div>
              <div className="text-lg font-black tracking-tight">متجري <span className="text-indigo-600">Matjari</span></div>
              <div className="text-[11px] text-slate-500">منشئ المتاجر الذكي</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className={`h-2 w-2 rounded-full ${saved ? "bg-emerald-500" : "bg-amber-500"}`} />
            {saved ? "تم حفظ التغييرات على هذا الجهاز" : "الحفظ المحلي غير متاح"}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.88fr)] lg:gap-8 lg:py-9">
        <section className="min-w-0">
          <div className="mb-6">
            <div className="mb-2 text-xs font-bold tracking-wide text-indigo-600">رابط إعداد المتجر · {params.id}</div>
            <h1 className="text-2xl font-black sm:text-3xl">خلّنا نبني متجرك خطوة بخطوة</h1>
            <p className="mt-2 text-sm leading-7 text-slate-500">أدخل بيانات متجرك، ثم اختر التصميم الذي يعكس هويته. ستشاهد المعاينة تتحدث مباشرة.</p>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-2">
            <button onClick={() => setStep(1)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-right transition ${step === 1 ? "bg-slate-900 text-white shadow" : "text-slate-500 hover:bg-slate-50"}`}>
              <span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-black ${step === 1 ? "bg-white/15" : "bg-slate-100 text-slate-600"}`}>١</span>
              <span><b className="block text-sm">بيانات المتجر</b><small className={step === 1 ? "text-slate-300" : "text-slate-400"}>الخطوة الأولى</small></span>
            </button>
            <button onClick={() => canContinue && setStep(2)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-right transition ${step === 2 ? "bg-slate-900 text-white shadow" : "text-slate-500 hover:bg-slate-50"}`}>
              <span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-black ${step === 2 ? "bg-white/15" : "bg-slate-100 text-slate-600"}`}>٢</span>
              <span><b className="block text-sm">اختر التصميم</b><small className={step === 2 ? "text-slate-300" : "text-slate-400"}>الخطوة الثانية</small></span>
            </button>
          </div>

          {step === 1 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,.04)] sm:p-7">
              <div className="mb-6">
                <div className="text-xs font-bold text-indigo-600">الخطوة ١ من ٣</div>
                <h2 className="mt-1 text-xl font-black">عرّفنا على متجرك</h2>
                <p className="mt-1 text-sm text-slate-500">هذه المعلومات ستظهر في إعدادات المتجر وملخصه النهائي.</p>
              </div>

              <div className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold">اسم المتجر <span className="text-rose-500">*</span></span>
                  <input value={draft.storeName} onChange={(e) => update("storeName", e.target.value)} placeholder="مثال: لمسة عطر" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold">نوع المتجر</span>
                  <select value={draft.storeType} onChange={(e) => update("storeType", e.target.value as StoreType)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50">
                    {Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold">رقم الواتساب <span className="text-rose-500">*</span></span>
                  <input dir="ltr" inputMode="tel" value={draft.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} placeholder="9665xxxxxxxx" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-left text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" />
                  <small className="mt-1.5 block text-xs text-slate-400">أدخل مفتاح الدولة، مثال: 9665xxxxxxxx</small>
                </label>

                <div>
                  <span className="mb-2 block text-sm font-bold">شعار المتجر <span className="font-normal text-slate-400">(اختياري الآن)</span></span>
                  <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/40">
                    <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-white text-2xl text-slate-400">
                      {draft.logo ? <img src={draft.logo} alt="شعار المتجر" className="h-full w-full object-contain" /> : "＋"}
                    </span>
                    <span className="min-w-0 flex-1"><b className="block text-sm">{draft.logo ? "تم اختيار الشعار" : "اضغط لرفع شعار"}</b><small className="mt-1 block text-xs text-slate-400">PNG أو JPG · حتى 3 ميجابايت</small></span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadLogo(e.target.files?.[0])} />
                  </label>
                  {logoError && <p className="mt-2 text-xs text-rose-600">{logoError}</p>}
                  {draft.logo && <button type="button" onClick={() => update("logo", "")} className="mt-2 text-xs font-bold text-rose-600">إزالة الشعار</button>}
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-slate-400">يمكنك تعديل هذه البيانات لاحقاً.</span>
                <button disabled={!canContinue} onClick={() => setStep(2)} className="rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none">التالي: اختيار التصميم <span className="mr-2">←</span></button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,.04)] sm:p-7">
              <div className="mb-6">
                <div className="text-xs font-bold text-indigo-600">الخطوة ٢ من ٣</div>
                <h2 className="mt-1 text-xl font-black">اختر شخصية متجرك</h2>
                <p className="mt-1 text-sm text-slate-500">اختر القالب الأقرب لمنتجاتك وطريقة عرضها.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {templates.map((template) => (
                  <button key={template.id} onClick={() => update("template", template.id)} className={`group overflow-hidden rounded-2xl border-2 text-right transition ${draft.template === template.id ? "border-indigo-600 bg-indigo-50/40 ring-4 ring-indigo-50" : "border-slate-200 hover:border-slate-300"}`}>
                    <TemplateArtwork template={template.id} />
                    <div className="p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <b className="text-sm">{template.name}</b>
                        <span className={`grid h-5 w-5 place-items-center rounded-full border text-[10px] ${draft.template === template.id ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 text-transparent"}`}>✓</span>
                      </div>
                      <div className="mt-1 text-[10px] font-black tracking-[.16em] text-slate-400">{template.english}</div>
                      <p className="mt-2 text-xs leading-5 text-slate-500">{template.description}</p>
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button onClick={() => setStep(1)} className="rounded-xl border border-slate-200 px-6 py-3.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50">رجوع للبيانات</button>
                <div className="text-xs text-slate-400">تم اختيار: <b className="text-slate-700">{selectedTemplate.name}</b></div>
              </div>
              <div className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-800">هذه المرحلة تشمل البيانات والقالب والمعاينة فقط. سنضيف محرر البلوكات في الخطوة الثالثة بعد اعتماد الهيكل.</div>
            </div>
          )}
        </section>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="mb-3 flex items-center justify-between">
            <div><div className="text-xs font-bold text-indigo-600">معاينة مباشرة</div><h2 className="mt-1 text-lg font-black">شكل متجرك</h2></div>
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">تتحدث تلقائياً</span>
          </div>
          <div className="rounded-[30px] border border-slate-200 bg-slate-900 p-2.5 shadow-[0_25px_70px_rgba(15,23,42,.15)]">
            <div className="overflow-hidden rounded-[22px]" style={{ background: selectedTemplate.surface, color: selectedTemplate.text }}>
              <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${draft.template === "luxury" ? "#ffffff20" : "#00000012"}` }}>
                <div className="flex items-center gap-2">
                  {draft.logo ? <img src={draft.logo} alt="" className="h-8 w-8 rounded-full object-contain" /> : <span className="grid h-8 w-8 place-items-center rounded-full text-xs font-black" style={{ background: selectedTemplate.accent, color: draft.template === "luxury" ? "#171717" : "#fff" }}>{draft.storeName.trim().slice(0, 1) || "م"}</span>}
                  <b className="max-w-[170px] truncate text-sm">{draft.storeName || "اسم متجرك"}</b>
                </div>
                <span className="text-lg">☰</span>
              </div>
              {draft.template === "luxury" ? (
                <div className="px-5 pb-6 pt-8 text-center">
                  <div className="mx-auto mb-4 h-32 w-32 rounded-full border p-2" style={{ borderColor: selectedTemplate.accent }}><div className="grid h-full w-full place-items-center rounded-full text-4xl" style={{ background: "#29251f" }}>✧</div></div>
                  <div className="text-[9px] tracking-[.3em]" style={{ color: selectedTemplate.accent }}>THE ART OF ELEGANCE</div>
                  <h3 className="mt-3 text-2xl font-black">{draft.storeName || "أناقة تليق بك"}</h3>
                  <p className="mt-2 text-xs opacity-65">اكتشف تشكيلتنا المختارة بعناية</p>
                  <button className="mt-5 px-6 py-2.5 text-[11px] font-bold" style={{ background: selectedTemplate.button, color: "#171717" }}>اكتشف المجموعة</button>
                </div>
              ) : draft.template === "fast" ? (
                <div className="p-4">
                  <div className="rounded-2xl p-4" style={{ background: "#e3eee7" }}>
                    <div className="text-[10px] font-bold" style={{ color: selectedTemplate.accent }}>اطلبها الآن بسهولة</div>
                    <h3 className="mt-2 text-xl font-black">{draft.storeName || "كل احتياجاتك في مكان واحد"}</h3>
                    <button className="mt-3 rounded-lg px-4 py-2 text-xs font-bold text-white" style={{ background: selectedTemplate.button }}>اطلب عبر واتساب</button>
                  </div>
                  <div className="mt-4 flex items-center justify-between"><b className="text-sm">الأكثر طلباً</b><span className="text-[10px]" style={{ color: selectedTemplate.accent }}>عرض الكل</span></div>
                  <div className="mt-3 grid grid-cols-3 gap-2">{[1,2,3].map((n) => <div key={n} className="rounded-xl bg-white p-2 text-center text-slate-700"><div className="mb-2 grid h-16 place-items-center rounded-lg bg-emerald-50 text-2xl">🛍️</div><b className="text-[9px]">منتج {n}</b><small className="mt-1 block text-[9px]">٢٥ ر.س</small></div>)}</div>
                </div>
              ) : (
                <div className="p-4">
                  <div className="grid min-h-[145px] grid-cols-2 overflow-hidden rounded-2xl" style={{ background: "#edf0ff" }}>
                    <div className="flex flex-col justify-center p-3 text-slate-800"><small className="text-[9px] font-bold text-indigo-600">اكتشف الجديد</small><h3 className="mt-2 text-lg font-black">{draft.storeName || "أسلوبك يبدأ من هنا"}</h3><p className="mt-2 text-[9px] text-slate-500">منتجات مختارة لتناسب ذوقك</p><span className="mt-3 w-fit rounded-full bg-indigo-600 px-3 py-1.5 text-[9px] font-bold text-white">تسوق الآن</span></div>
                    <div className="grid place-items-center bg-gradient-to-br from-violet-200 via-indigo-100 to-sky-100 text-5xl">✦</div>
                  </div>
                  <div className="mt-4 flex items-center justify-between"><b className="text-sm">تسوق حسب الفئة</b><span className="text-[10px] text-indigo-600">عرض الكل</span></div>
                  <div className="mt-3 grid grid-cols-3 gap-2">{["جديدنا","الأكثر طلباً","العروض"].map((x,i)=><div key={x} className="rounded-xl bg-slate-50 p-2 text-center text-slate-700"><div className={`mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full text-xl ${i===0?"bg-rose-100":i===1?"bg-amber-100":"bg-sky-100"}`}>{["✿","◇","♡"][i]}</div><b className="text-[9px]">{x}</b></div>)}</div>
                  <div className="mt-4 flex items-center justify-between"><b className="text-sm">مختاراتنا لك</b><span className="text-[10px] text-indigo-600">المزيد</span></div>
                  <div className="mt-3 grid grid-cols-2 gap-2">{[1,2].map((n)=><div key={n} className="rounded-xl border border-slate-100 p-2 text-slate-700"><div className="grid h-20 place-items-center rounded-lg bg-gradient-to-br from-orange-50 to-rose-100 text-3xl">✧</div><b className="mt-2 block text-[10px]">منتج مميز {n}</b><small className="text-[9px] text-indigo-600">٩٩ ر.س</small></div>)}</div>
                </div>
              )}
              <div className="px-4 py-3 text-center text-[9px] opacity-50" style={{ borderTop: `1px solid ${draft.template === "luxury" ? "#ffffff20" : "#00000012"}` }}>الرئيسية　 ·　 المنتجات　 ·　 تواصل معنا</div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
            <span>نوع النشاط: <b className="text-slate-800">{typeLabels[draft.storeType]}</b></span>
            <span>القالب: <b className="text-slate-800">{selectedTemplate.name}</b></span>
          </div>
          <p className="mt-3 text-center text-[11px] leading-5 text-slate-400">المعاينة توضيحية، وسيتم بناء تفاصيل الأقسام والمنتجات في الخطوة التالية.</p>
        </aside>
      </div>
    </main>
  );
}

function TemplateArtwork({ template }: { template: TemplateId }) {
  if (template === "luxury") {
    return <div className="h-36 bg-[#171717] p-3 text-[#f8f3e9]">
      <div className="flex items-center justify-between text-[8px]"><b>MAISON</b><span>☰</span></div>
      <div className="mt-3 flex h-[94px] items-center justify-center gap-3">
        <div className="h-20 w-20 rounded-full border border-[#c9a66b] bg-gradient-to-br from-[#3d352a] to-[#100f0d] p-2"><div className="h-full rounded-full border border-[#c9a66b]/40" /></div>
        <div><small className="text-[7px] tracking-[.2em] text-[#c9a66b]">COLLECTION</small><div className="mt-1 text-xl font-black">LUXE</div><div className="mt-2 h-1 w-12 bg-[#c9a66b]" /></div>
      </div>
    </div>;
  }
  if (template === "fast") {
    return <div className="h-36 bg-[#f4f8f5] p-3 text-[#18352a]">
      <div className="flex items-center justify-between text-[8px]"><b>متجرك</b><span>☰</span></div>
      <div className="mt-2 rounded-lg bg-[#dcebe1] p-2"><div className="text-[7px] text-[#16865f]">اطلب الآن</div><div className="mt-1 text-sm font-black">كل ما تحتاجه</div><div className="mt-2 h-4 w-14 rounded bg-[#16865f]" /></div>
      <div className="mt-2 grid grid-cols-4 gap-1">{[1,2,3,4].map((n)=><div key={n} className="h-7 rounded bg-white text-center text-xs leading-7">▧</div>)}</div>
    </div>;
  }
  return <div className="h-36 bg-white p-3 text-slate-800">
    <div className="flex items-center justify-between text-[8px]"><b>متجرك</b><span>☰</span></div>
    <div className="mt-2 grid h-[62px] grid-cols-2 overflow-hidden rounded-lg bg-indigo-50"><div className="flex flex-col justify-center p-2"><div className="text-[7px] text-indigo-600">اكتشف الجديد</div><div className="text-xs font-black">ستايلك الخاص</div></div><div className="bg-gradient-to-br from-violet-200 to-sky-100" /></div>
    <div className="mt-2 grid grid-cols-3 gap-1">{[1,2,3].map(n=><div key={n} className="h-7 rounded-full bg-slate-100" />)}</div>
  </div>;
}
