"use client";

import { useEffect, useMemo, useState } from "react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Hero from "@/components/blocks/Hero";
import Categories from "@/components/blocks/Categories";
import Products from "@/components/blocks/Products";
import DiscountBanner from "@/components/blocks/DiscountBanner";
import Reviews from "@/components/blocks/Reviews";
import WhyUs from "@/components/blocks/WhyUs";
import type { BlockType, StoreBlock } from "@/components/blocks/types";

type StoreType = "perfume" | "clothes" | "food" | "general" | "other";
type TemplateId = "luxury" | "modern" | "fast";
type StoreDraft = { storeName: string; storeType: StoreType; whatsapp: string; logo: string; template: TemplateId };
const initialDraft: StoreDraft = { storeName: "", storeType: "general", whatsapp: "", logo: "", template: "modern" };
const templates = [
  { id: "luxury" as const, name: "الفاخر", english: "LUXURY", description: "ألوان داكنة ومساحات أنيقة وعناوين بارزة", accent: "#c9a66b", surface: "#171717", text: "#f8f3e9" },
  { id: "modern" as const, name: "العصري", english: "MODERN", description: "تصميم فاتح وصور كبيرة ومساحات مريحة", accent: "#6d7df2", surface: "#ffffff", text: "#20243a" },
  { id: "fast" as const, name: "السريع", english: "FAST", description: "المنتجات أولاً وزر طلب واضح وسهل", accent: "#16865f", surface: "#f4f8f5", text: "#18352a" },
];
const typeLabels: Record<StoreType, string> = { perfume: "عطور", clothes: "ملابس", food: "أطعمة ومشروبات", general: "متجر عام", other: "أخرى" };
const blockLabels: Record<BlockType, string> = { hero: "واجهة رئيسية", categories: "التصنيفات", products: "المنتجات", discount: "بانر الخصم", reviews: "آراء العملاء", whyUs: "لماذا نحن" };
const blockDefaults: Record<BlockType, Omit<StoreBlock, "id" | "type">> = {
  hero: { title: "اكتشف مجموعتنا المميزة", text: "منتجات مختارة بعناية لتناسب ذوقك", image: "", buttonText: "تسوق الآن" },
  categories: { title: "تسوق حسب التصنيف", text: "اختر القسم الذي يناسبك", image: "", buttonText: "عرض التصنيفات" },
  products: { title: "الأكثر مبيعاً", text: "منتجات نالت إعجاب عملائنا", image: "", buttonText: "عرض جميع المنتجات" },
  discount: { title: "خصم خاص لفترة محدودة", text: "لا تفوت عروضنا المميزة", image: "", buttonText: "اكتشف العرض" },
  reviews: { title: "ماذا يقول عملاؤنا؟", text: "ثقة عملائنا هي سر نجاحنا", image: "", buttonText: "كل التقييمات" },
  whyUs: { title: "لماذا تختارنا؟", text: "نهتم بتجربتك من أول زيارة حتى استلام طلبك", image: "", buttonText: "اعرف المزيد" },
};
const initialBlocks: StoreBlock[] = (["hero", "categories", "products", "discount", "reviews", "whyUs"] as BlockType[]).map((type, i) => ({ id: `${type}-${i+1}`, type, ...blockDefaults[type] }));

export default function MatjariEditorPage({ params }: { params: { id: string } }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draft, setDraft] = useState<StoreDraft>(initialDraft);
  const [blocks, setBlocks] = useState<StoreBlock[]>(initialBlocks);
  const [saved, setSaved] = useState(false);
  const [cloudStatus, setCloudStatus] = useState("");
  const [cloudSaving, setCloudSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const storageKey = useMemo(() => `matjari-draft-${params.id}`, [params.id]);
  const selectedTemplate = templates.find((item) => item.id === draft.template) ?? templates[1];
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const editingBlock = blocks.find((block) => block.id === editingId) ?? null;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        setDraft({ ...initialDraft, ...(parsed.draft ?? parsed) });
        if (Array.isArray(parsed.blocks) && parsed.blocks.length) setBlocks(parsed.blocks);
      }
    } catch { /* Keep the editor usable if a local draft is malformed. */ }
    finally { setHydrated(true); }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ draft, blocks }));
      setSaved(true);
    } catch { setSaved(false); }
  }, [draft, blocks, storageKey, hydrated]);

  async function saveToCloud() {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(params.id)) {
      setCloudStatus("رابط المتجر يجب أن يحتوي على معرّف UUID صالح للحفظ السحابي.");
      return;
    }
    setCloudSaving(true);
    setCloudStatus("جارٍ حفظ نسخة في السحابة…");
    try {
      const response = await fetch("https://ohuzrzdwfvvkmzhsspoq.supabase.co/functions/v1/matjari-store?id=" + encodeURIComponent(params.id), {
        method: "POST",
        headers: { apikey: "sb_publishable_bETOdlRxomXIQBuAasCKFA_YIsv20WR", "Content-Type": "application/json" },
        body: JSON.stringify({ data_json: { draft, blocks } }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر الحفظ السحابي.");
      setCloudStatus("تم حفظ نسخة في Supabase بنجاح.");
    } catch (error) {
      setCloudStatus(error instanceof Error ? error.message : "تعذر الاتصال بقاعدة البيانات.");
    } finally {
      setCloudSaving(false);
    }
  }

  function updateDraft<K extends keyof StoreDraft>(key: K, value: StoreDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function uploadImage(file: File | undefined, callback: (value: string) => void, maxMb = 3) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setLogoError("يرجى اختيار ملف صورة."); return; }
    if (file.size > maxMb * 1024 * 1024) { setLogoError(`حجم الصورة يجب ألا يتجاوز ${maxMb} ميجابايت.`); return; }
    setLogoError("");
    const reader = new FileReader();
    reader.onload = () => callback(String(reader.result || ""));
    reader.onerror = () => setLogoError("تعذر قراءة الصورة، حاول مرة أخرى.");
    reader.readAsDataURL(file);
  }
  function addBlock(type: BlockType) {
    const id = `${type}-${Date.now()}`;
    setBlocks((current) => [...current, { id, type, ...blockDefaults[type] }]);
    setEditingId(id);
  }
  function updateBlock(id: string, patch: Partial<StoreBlock>) {
    setBlocks((current) => current.map((block) => block.id === id ? { ...block, ...patch } : block));
  }
  function removeBlock(id: string) {
    setBlocks((current) => current.filter((block) => block.id !== id));
    if (editingId === id) setEditingId(null);
  }
  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setBlocks((current) => {
      const oldIndex = current.findIndex((block) => block.id === active.id);
      const newIndex = current.findIndex((block) => block.id === over.id);
      return oldIndex < 0 || newIndex < 0 ? current : arrayMove(current, oldIndex, newIndex);
    });
  }
  const canContinue = draft.storeName.trim().length > 1 && draft.whatsapp.trim().length > 5;

  return (
    <main dir="rtl" className="min-h-screen bg-[#f5f6fa] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-900 text-lg font-black text-white">م</div><div><div className="text-lg font-black">متجري <span className="text-indigo-600">Matjari</span></div><div className="text-[11px] text-slate-500">منشئ المتاجر الذكي</div></div></div>
          <div className="flex flex-wrap items-center justify-end gap-2"><span className="text-xs text-slate-500">{saved ? "محفوظ على هذا الجهاز" : "الحفظ المحلي غير متاح"}</span><button onClick={saveToCloud} disabled={cloudSaving || !hydrated} className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{cloudSaving ? "جارٍ الحفظ…" : "حفظ سحابي"}</button></div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:py-8">
        <div className="mb-6"><div className="mb-2 text-xs font-bold text-indigo-600">رابط إعداد المتجر · {params.id}</div><h1 className="text-2xl font-black sm:text-3xl">خلّنا نبني متجرك خطوة بخطوة</h1><p className="mt-2 text-sm text-slate-500">بيانات المتجر، ثم التصميم، ثم ترتيب أقسام متجرك وتخصيصها.</p><a href={`/summary/${encodeURIComponent(params.id)}`} className="mt-3 inline-flex rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700">عرض ملخص المتجر وتصدير JSON ←</a>{cloudStatus && <p className="mt-2 text-xs text-indigo-700">{cloudStatus}</p>}</div>

        <div className="mb-6 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-2">
          {([{n:1,label:"بيانات المتجر"},{n:2,label:"اختيار التصميم"},{n:3,label:"بناء الأقسام"}] as const).map(({n,label})=><button key={n} onClick={()=>{ if(n===1 || (n===2 && canContinue) || (n===3 && canContinue)) setStep(n); }} className={`flex items-center gap-2 rounded-xl px-2 py-3 text-right transition sm:gap-3 sm:px-3 ${step===n?"bg-slate-900 text-white shadow":"text-slate-500 hover:bg-slate-50"}`}><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-black ${step===n?"bg-white/15":"bg-slate-100 text-slate-600"}`}>{n}</span><b className="text-xs sm:text-sm">{label}</b></button>)}
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(390px,0.9fr)]">
          <section className="min-w-0">
            {step === 1 && <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6"><div className="text-xs font-bold text-indigo-600">الخطوة ١ من ٣</div><h2 className="mt-1 text-xl font-black">عرّفنا على متجرك</h2><p className="mt-1 text-sm text-slate-500">أدخل المعلومات الأساسية التي ستظهر في متجرك.</p></div>
              <div className="space-y-5">
                <label className="block"><span className="mb-2 block text-sm font-bold">اسم المتجر <span className="text-rose-500">*</span></span><input value={draft.storeName} onChange={(e)=>updateDraft("storeName",e.target.value)} placeholder="مثال: لمسة عطر" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></label>
                <label className="block"><span className="mb-2 block text-sm font-bold">نوع المتجر</span><select value={draft.storeType} onChange={(e)=>updateDraft("storeType",e.target.value as StoreType)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none focus:border-indigo-400">{Object.entries(typeLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
                <label className="block"><span className="mb-2 block text-sm font-bold">رقم الواتساب <span className="text-rose-500">*</span></span><input dir="ltr" inputMode="tel" value={draft.whatsapp} onChange={(e)=>updateDraft("whatsapp",e.target.value)} placeholder="9665xxxxxxxx" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-left text-sm outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /><small className="mt-1 block text-xs text-slate-400">أدخل مفتاح الدولة، مثال: 9665xxxxxxxx</small></label>
                <div><span className="mb-2 block text-sm font-bold">شعار المتجر <span className="font-normal text-slate-400">(اختياري)</span></span><label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4"><span className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl border bg-white text-2xl text-slate-400">{draft.logo?<img src={draft.logo} alt="شعار المتجر" className="h-full w-full object-contain"/>:"＋"}</span><span className="flex-1"><b className="block text-sm">{draft.logo?"تم اختيار الشعار":"اضغط لرفع شعار"}</b><small className="text-xs text-slate-400">PNG أو JPG · حتى 3 ميجابايت</small></span><input type="file" accept="image/*" className="hidden" onChange={(e)=>uploadImage(e.target.files?.[0],(value)=>updateDraft("logo",value))}/></label>{draft.logo&&<button onClick={()=>updateDraft("logo","")} className="mt-2 text-xs font-bold text-rose-600">إزالة الشعار</button>}{logoError&&<p className="mt-2 text-xs text-rose-600">{logoError}</p>}</div>
              </div>
              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><span className="text-xs text-slate-400">يمكنك تعديل البيانات لاحقاً.</span><button disabled={!canContinue} onClick={()=>setStep(2)} className="rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white disabled:bg-slate-300">التالي: اختيار التصميم ←</button></div>
            </div>}

            {step === 2 && <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6"><div className="text-xs font-bold text-indigo-600">الخطوة ٢ من ٣</div><h2 className="mt-1 text-xl font-black">اختر شخصية متجرك</h2><p className="mt-1 text-sm text-slate-500">اختر القالب الأقرب لمنتجاتك وطريقة عرضها.</p></div>
              <div className="grid gap-4 sm:grid-cols-3">{templates.map((template)=><button key={template.id} onClick={()=>updateDraft("template",template.id)} className={`overflow-hidden rounded-2xl border-2 text-right transition ${draft.template===template.id?"border-indigo-600 bg-indigo-50/40 ring-4 ring-indigo-50":"border-slate-200 hover:border-slate-300"}`}><TemplateArtwork template={template.id}/><div className="p-3.5"><div className="flex items-center justify-between"><b className="text-sm">{template.name}</b><span className="text-xs">{draft.template===template.id?"●":"○"}</span></div><div className="mt-1 text-[10px] font-black tracking-widest text-slate-400">{template.english}</div><p className="mt-2 text-xs leading-5 text-slate-500">{template.description}</p></div></button>)}</div>
              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><button onClick={()=>setStep(1)} className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600">رجوع</button><button onClick={()=>setStep(3)} className="rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white">التالي: بناء الأقسام ←</button></div>
            </div>}

            {step === 3 && <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5"><div className="text-xs font-bold text-indigo-600">الخطوة ٣ من ٣</div><h2 className="mt-1 text-xl font-black">رتّب أقسام متجرك</h2><p className="mt-1 text-sm leading-6 text-slate-500">اسحب الأقسام لتغيير ترتيبها، أو افتح «تعديل» لتغيير العنوان والوصف والصورة.</p></div>
              <div className="mb-5"><div className="mb-2 text-xs font-bold text-slate-500">إضافة قسم جديد</div><div className="flex flex-wrap gap-2">{(Object.keys(blockLabels) as BlockType[]).map(type=><button key={type} onClick={()=>addBlock(type)} className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">＋ {blockLabels[type]}</button>)}</div></div>
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={blocks.map((block)=>block.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2">{blocks.map((block,index)=><SortableBlockRow key={block.id} block={block} index={index} onEdit={()=>setEditingId(block.id)} onDelete={()=>removeBlock(block.id)}/>)}</div>
                </SortableContext>
              </DndContext>
              {blocks.length===0&&<div className="rounded-2xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-400">أضف أول قسم لمتجرك من الخيارات أعلاه.</div>}
              <div className="mt-7 flex items-center justify-between gap-3"><button onClick={()=>setStep(2)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600">رجوع للتصميم</button><span className="text-xs text-slate-400">{blocks.length} أقسام في متجرك</span></div>
            </div>}
          </section>

          <aside className="min-w-0 xl:sticky xl:top-24">
            <div className="mb-3 flex items-center justify-between"><div><div className="text-xs font-bold text-indigo-600">معاينة مباشرة</div><h2 className="mt-1 text-lg font-black">شكل متجرك</h2></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">تتحدث تلقائياً</span></div>
            <div className="rounded-[30px] border border-slate-200 bg-slate-900 p-2.5 shadow-[0_25px_70px_rgba(15,23,42,.15)]">
              <div className="overflow-hidden rounded-[22px] p-4" style={{background:selectedTemplate.surface,color:selectedTemplate.text}}>
                <div className="mb-4 flex items-center justify-between border-b pb-3" style={{borderColor:draft.template==="luxury"?"#ffffff20":"#00000012"}}><div className="flex items-center gap-2">{draft.logo?<img src={draft.logo} alt="" className="h-8 w-8 rounded-full object-contain"/>:<span className="grid h-8 w-8 place-items-center rounded-full text-xs font-black" style={{background:selectedTemplate.accent,color:"#fff"}}>{draft.storeName.slice(0,1)||"م"}</span>}<b className="text-sm">{draft.storeName||"اسم متجرك"}</b></div><span>☰</span></div>
                {step===3 ? <div className="space-y-5">{blocks.map((block)=><div key={block.id} className="rounded-xl" style={{color:selectedTemplate.text}}><BlockPreview block={block} accent={selectedTemplate.accent} dark={draft.template==="luxury"}/></div>)}{blocks.length===0&&<p className="py-10 text-center text-xs opacity-50">أضف أقساماً لتظهر هنا</p>}</div> : <TemplatePreview draft={draft} template={selectedTemplate}/>}
                <div className="mt-5 border-t pt-3 text-center text-[9px] opacity-50" style={{borderColor:draft.template==="luxury"?"#ffffff20":"#00000012"}}>الرئيسية　 ·　 المنتجات　 ·　 تواصل معنا</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500"><span>النشاط: <b className="text-slate-800">{typeLabels[draft.storeType]}</b></span><span>القالب: <b className="text-slate-800">{selectedTemplate.name}</b></span></div>
          </aside>
        </div>
      </div>

      {editingBlock && <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40" onMouseDown={(e)=>{if(e.target===e.currentTarget)setEditingId(null);}}>
        <div className="h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-2xl sm:p-7">
          <div className="mb-6 flex items-center justify-between"><div><div className="text-xs font-bold text-indigo-600">تخصيص القسم</div><h2 className="mt-1 text-xl font-black">{blockLabels[editingBlock.type]}</h2></div><button onClick={()=>setEditingId(null)} className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-lg">×</button></div>
          <div className="space-y-5">
            <label className="block"><span className="mb-2 block text-sm font-bold">العنوان</span><input value={editingBlock.title} onChange={(e)=>updateBlock(editingBlock.id,{title:e.target.value})} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400"/></label>
            <label className="block"><span className="mb-2 block text-sm font-bold">النص / الوصف</span><textarea rows={4} value={editingBlock.text} onChange={(e)=>updateBlock(editingBlock.id,{text:e.target.value})} className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400"/></label>
            <div><span className="mb-2 block text-sm font-bold">الصورة</span><label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">{editingBlock.image?<img src={editingBlock.image} alt="صورة القسم" className="h-16 w-20 rounded-lg object-cover"/>:<span className="grid h-16 w-20 place-items-center rounded-lg bg-slate-200 text-2xl text-slate-500">▧</span>}<span className="text-xs text-slate-500">اضغط لاختيار صورة<br/>حتى 3 ميجابايت</span><input type="file" accept="image/*" className="hidden" onChange={(e)=>uploadImage(e.target.files?.[0],(value)=>updateBlock(editingBlock.id,{image:value}))}/></label>{editingBlock.image&&<button onClick={()=>updateBlock(editingBlock.id,{image:""})} className="mt-2 text-xs font-bold text-rose-600">إزالة الصورة</button>}{logoError&&<p className="mt-2 text-xs text-rose-600">{logoError}</p>}</div>
            <label className="block"><span className="mb-2 block text-sm font-bold">نص الزر</span><input value={editingBlock.buttonText} onChange={(e)=>updateBlock(editingBlock.id,{buttonText:e.target.value})} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400"/></label>
          </div>
          <button onClick={()=>setEditingId(null)} className="mt-8 w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white">حفظ التعديلات</button>
        </div>
      </div>}
    </main>
  );
}

function SortableBlockRow({block,index,onEdit,onDelete}:{block:StoreBlock;index:number;onEdit:()=>void;onDelete:()=>void}) {
 const {attributes,listeners,setNodeRef,transform,transition,isDragging}=useSortable({id:block.id});
 return <div ref={setNodeRef} style={{transform:CSS.Transform.toString(transform),transition,opacity:isDragging?0.5:1}} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
  <button {...attributes} {...listeners} aria-label="اسحب لإعادة الترتيب" className="cursor-grab touch-none rounded-lg bg-slate-100 px-2.5 py-3 text-slate-500 active:cursor-grabbing">⠿</button>
  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-xs font-black text-indigo-700">{index+1}</span>
  <div className="min-w-0 flex-1"><b className="block truncate text-sm">{block.title||blockLabels[block.type]}</b><small className="text-xs text-slate-400">{blockLabels[block.type]}</small></div>
  <button onClick={onEdit} className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">تعديل</button>
  <button onClick={onDelete} aria-label="حذف القسم" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">حذف</button>
 </div>;
}

function BlockPreview({block,accent,dark}:{block:StoreBlock;accent:string;dark:boolean}) {
 const props={block,accent,dark};
 switch(block.type) {
  case "hero": return <Hero {...props}/>;
  case "categories": return <Categories {...props}/>;
  case "products": return <Products {...props}/>;
  case "discount": return <DiscountBanner {...props}/>;
  case "reviews": return <Reviews {...props}/>;
  case "whyUs": return <WhyUs {...props}/>;
 }
}

function TemplatePreview({draft,template}:{draft:StoreDraft;template:(typeof templates)[number]}) {
 return <div className="py-8 text-center"><div className="mx-auto mb-4 grid h-28 w-28 place-items-center rounded-full border text-5xl" style={{borderColor:template.accent,background:`${template.accent}20`,color:template.accent}}>✧</div><div className="text-[9px] font-bold tracking-[.25em]" style={{color:template.accent}}>{template.english} COLLECTION</div><h3 className="mt-3 text-2xl font-black">{draft.storeName||"أناقة تليق بك"}</h3><p className="mt-2 text-xs opacity-65">اكتشف تشكيلتنا المختارة بعناية</p><button className="mt-5 rounded-full px-6 py-2.5 text-[11px] font-bold text-white" style={{background:template.accent}}>اكتشف المجموعة</button><div className="mt-7 grid grid-cols-3 gap-2">{["جديدنا","الأكثر طلباً","العروض"].map((x,i)=><div key={x} className="rounded-xl p-3 text-[9px]" style={{background:`${template.accent}15`}}>{["✿","◇","♡"][i]}<b className="mt-1 block">{x}</b></div>)}</div></div>;
}

function TemplateArtwork({template}:{template:TemplateId}) {
 if(template==="luxury") return <div className="h-36 bg-[#171717] p-3 text-[#f8f3e9]"><div className="flex justify-between text-[8px]"><b>MAISON</b><span>☰</span></div><div className="mt-3 flex h-24 items-center justify-center gap-3"><div className="h-20 w-20 rounded-full border border-[#c9a66b] bg-gradient-to-br from-[#3d352a] to-[#100f0d] p-2"><div className="h-full rounded-full border border-[#c9a66b]/40"/></div><b className="text-xl">LUXE</b></div></div>;
 if(template==="fast") return <div className="h-36 bg-[#f4f8f5] p-3 text-[#18352a]"><div className="flex justify-between text-[8px]"><b>متجرك</b><span>☰</span></div><div className="mt-2 rounded-lg bg-[#dcebe1] p-2"><small>اطلب الآن</small><div className="text-sm font-black">كل ما تحتاجه</div><div className="mt-2 h-4 w-14 rounded bg-[#16865f]"/></div><div className="mt-2 grid grid-cols-4 gap-1">{[1,2,3,4].map(n=><div key={n} className="h-7 rounded bg-white text-center">▧</div>)}</div></div>;
 return <div className="h-36 bg-white p-3 text-slate-800"><div className="flex justify-between text-[8px]"><b>متجرك</b><span>☰</span></div><div className="mt-2 grid h-16 grid-cols-2 rounded-lg bg-indigo-50"><div className="flex flex-col justify-center p-2"><small className="text-indigo-600">اكتشف الجديد</small><b className="text-xs">ستايلك الخاص</b></div><div className="bg-gradient-to-br from-violet-200 to-sky-100"/></div><div className="mt-2 grid grid-cols-3 gap-1">{[1,2,3].map(n=><div key={n} className="h-7 rounded-full bg-slate-100"/>)}</div></div>;
}
