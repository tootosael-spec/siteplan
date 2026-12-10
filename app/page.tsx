"use client";

import { useMemo, useState } from "react";

type BlockType = "header" | "hero" | "text" | "products" | "button" | "image" | "features" | "footer" | "spacer";
type Block = { id: string; type: BlockType; title: string; text: string; textColor: string; backgroundColor: string };

const catalog: { type: BlockType; label: string; icon: string; hint: string; title: string; text: string }[] = [
  { type: "header", label: "رأس الصفحة", icon: "▤", hint: "الشعار وروابط التنقل", title: "متجري", text: "الرئيسية · المنتجات · تواصل معنا" },
  { type: "hero", label: "قسم ترحيبي", icon: "✦", hint: "عنوان رئيسي ووصف وزر", title: "اكتشف مجموعتنا الجديدة", text: "منتجات مختارة بعناية لتجربة تسوق أفضل." },
  { type: "text", label: "نص ومحتوى", icon: "T", hint: "عنوان وفقرة تعريفية", title: "عن المتجر", text: "نقدم لك منتجات مميزة بجودة عالية وخدمة موثوقة." },
  { type: "products", label: "شبكة المنتجات", icon: "▦", hint: "بطاقات منتجات تجريبية", title: "منتجاتنا المميزة", text: "اكتشف أحدث المنتجات" },
  { type: "button", label: "زر إجراء", icon: "▣", hint: "دعوة لاتخاذ إجراء", title: "ابدأ التسوق الآن", text: "تسوق الآن" },
  { type: "image", label: "صورة", icon: "▧", hint: "مساحة صورة قابلة للتخصيص", title: "صورة مميزة", text: "أضف وصف الصورة هنا" },
  { type: "features", label: "مميزات", icon: "◇", hint: "ثلاث مزايا للخدمة", title: "لماذا تختارنا؟", text: "جودة مضمونة · شحن سريع · دعم متواصل" },
  { type: "footer", label: "تذييل الصفحة", icon: "▱", hint: "معلومات وحقوق النشر", title: "متجري", text: "جميع الحقوق محفوظة © 2026" },
  { type: "spacer", label: "مسافة فاصلة", icon: "↕", hint: "مساحة فارغة بين الأقسام", title: "مسافة", text: " " },
];

const makeBlock = (type: BlockType): Block => {
  const item = catalog.find((x) => x.type === type)!;
  return { id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type, title: item.title, text: item.text, textColor: "#172033", backgroundColor: "#ffffff" };
};

function escapeCode(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, " ");
}

function makeReactCode(blocks: Block[]) {
  const render = blocks.map((b) => {
    const title = escapeCode(b.title);
    const body = escapeCode(b.text);
    switch (b.type) {
      case "header": return `      <header className="site-header"><strong>${title}</strong><nav>${body.split("·").map((x) => `<a href="#">${x.trim()}</a>`).join("")}</nav></header>`;
      case "hero": return `      <section className="hero"><div><h1>${title}</h1><p>${body}</p><a className="primary-button" href="#">تسوق الآن</a></div></section>`;
      case "text": return `      <section className="text-section"><h2>${title}</h2><p>${body}</p></section>`;
      case "products": return `      <section className="products"><h2>${title}</h2><p>${body}</p><div className="product-grid">{[1,2,3].map((item) => <article className="product-card" key={item}><div className="product-image" /><strong>منتج {item}</strong><span>99 ر.س</span></article>)}</div></section>`;
      case "button": return `      <section className="action-section"><a className="primary-button" href="#">${body || title}</a></section>`;
      case "image": return `      <figure className="image-section"><div className="image-placeholder">مساحة الصورة</div><figcaption>${body || title}</figcaption></figure>`;
      case "features": return `      <section className="features"><h2>${title}</h2><div className="feature-list">${body.split("·").map((x) => `<span>${x.trim()}</span>`).join("")}</div></section>`;
      case "footer": return `      <footer className="site-footer"><strong>${title}</strong><p>${body}</p></footer>`;
      default: return `      <div className="spacer" aria-hidden="true" />`;
    }
  }).map((markup, index) => {
    const b = blocks[index];
    return "      <div style={{ color: '" + b.textColor + "', backgroundColor: '" + b.backgroundColor + "' }}>\n" + markup + "\n      </div>";
  }).join("\n");
  return `export default function Page() {\n  return (\n    <main className="page">\n${render}\n    </main>\n  );\n}\n`;
}

function makeCss() {
  return `:root { --brand: #2457c5; --ink: #172033; --muted: #64748b; --surface: #f5f7fb; }\n* { box-sizing: border-box; }\n.page { min-height: 100vh; padding: 24px; color: var(--ink); background: white; font-family: Arial, sans-serif; }\n.site-header { display:flex; justify-content:space-between; align-items:center; gap:20px; padding:18px 24px; border-bottom:1px solid #e5e7eb; }\n.site-header nav { display:flex; flex-wrap:wrap; gap:18px; }\n.site-header a { color:inherit; text-decoration:none; }\n.hero { padding:72px 7%; border-radius:20px; background:linear-gradient(120deg,#eef3ff,#f4f8ff); }\n.hero h1 { font-size:clamp(30px,5vw,52px); margin:0 0 14px; }\n.hero p,.text-section p,.products p { color:var(--muted); line-height:1.9; }\n.primary-button { display:inline-block; margin-top:18px; padding:13px 22px; border-radius:10px; background:var(--brand); color:white; text-decoration:none; font-weight:bold; }\n.text-section,.products,.features { padding:38px 4%; }\n.product-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; margin-top:20px; }\n.product-card { display:grid; gap:10px; padding:14px; border:1px solid #e5e7eb; border-radius:14px; }\n.product-image,.image-placeholder { min-height:150px; border-radius:10px; background:linear-gradient(135deg,#e9edfa,#f3f5fa); }\n.product-card span { color:var(--brand); }\n.action-section { padding:24px 4%; }\n.image-section { margin:24px 4%; }\n.image-section figcaption { margin-top:10px; color:var(--muted); }\n.feature-list { display:flex; flex-wrap:wrap; gap:12px; margin-top:18px; }\n.feature-list span { padding:14px 18px; border-radius:12px; background:var(--surface); }\n.site-footer { margin-top:30px; padding:30px; text-align:center; color:white; background:#172033; border-radius:16px; }\n.spacer { height:56px; }\n@media(max-width:640px) { .page { padding:12px; } .site-header { align-items:flex-start; flex-direction:column; } .product-grid { grid-template-columns:1fr; } .hero { padding:42px 22px; } }\n`;
}

export default function Home() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [codeTab, setCodeTab] = useState<"tsx" | "css">("tsx");
  const [copied, setCopied] = useState(false);
  const [colorTarget, setColorTarget] = useState<"textColor" | "backgroundColor">("textColor");
  const selected = blocks.find((b) => b.id === selectedId) ?? null;
  const code = useMemo(() => codeTab === "tsx" ? makeReactCode(blocks) : makeCss(), [blocks, codeTab]);

  function addBlock(type: BlockType, at?: number) {
    const block = makeBlock(type);
    setBlocks((old) => {
      const next = [...old];
      next.splice(at === undefined ? next.length : at, 0, block);
      return next;
    });
    setSelectedId(block.id);
  }
  function updateSelected(key: "title" | "text" | "textColor" | "backgroundColor", value: string) {
    if (!selectedId) return;
    setBlocks((old) => old.map((b) => b.id === selectedId ? { ...b, [key]: value } : b));
  }
  function pickWheelColor(e: React.MouseEvent<HTMLDivElement>) {
    if (!selectedId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
    updateSelected(colorTarget, `hsl(${Math.round(hue)} 85% 48%)`);
  }
  function removeBlock(id: string) {
    setBlocks((old) => old.filter((b) => b.id !== id));
    if (selectedId === id) setSelectedId(null);
  }
  function handleDrop(e: React.DragEvent<HTMLDivElement>, targetIndex?: number) {
    e.preventDefault();
    if (!dragging) return;
    if (dragging.startsWith("new:")) {
      addBlock(dragging.slice(4) as BlockType, targetIndex);
    } else {
      setBlocks((old) => {
        const from = old.findIndex((b) => b.id === dragging);
        if (from < 0) return old;
        const next = [...old];
        const [moved] = next.splice(from, 1);
        let to = targetIndex === undefined ? next.length : targetIndex;
        if (from < to) to -= 1;
        next.splice(Math.max(0, to), 0, moved);
        return next;
      });
    }
    setDragging(null);
  }
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { setCopied(false); }
  }
  function downloadCode() {
    const files = [{ name: codeTab === "tsx" ? "page.tsx" : "page.css", content: code }];
    files.forEach((file) => {
      const blob = new Blob([file.content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = file.name; a.click(); URL.revokeObjectURL(url);
    });
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f4f6fa] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3">
          <div><div className="text-lg font-black">Template Studio</div><div className="text-xs text-slate-500">محرر بناء الصفحات بالبلوكات</div></div>
          <div className="flex gap-2"><button onClick={() => { setBlocks([]); setSelectedId(null); }} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">تفريغ الصفحة</button><button onClick={downloadCode} disabled={!blocks.length} className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-40">تنزيل الكود</button></div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1600px] gap-4 p-3 md:grid-cols-[245px_minmax(0,1fr)] md:p-5">
        <aside className="order-2 rounded-2xl border border-slate-200 bg-white p-4 md:order-1">
          <div className="mb-1 text-sm font-black">مكتبة البلوكات</div>
          <p className="mb-4 text-xs leading-6 text-slate-500">اسحب أي عنصر إلى مساحة العمل، أو اضغط عليه لإضافته من الجوال.</p>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
            {catalog.map((item) => (
              <button key={item.type} draggable onDragStart={() => setDragging("new:" + item.type)} onDragEnd={() => setDragging(null)} onClick={() => addBlock(item.type)} className="rounded-xl border border-slate-200 bg-white p-3 text-right transition hover:border-blue-400 hover:bg-blue-50 active:scale-[.98]">
                <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-lg font-black text-blue-700">{item.icon}</span><span className="text-sm font-bold">{item.label}</span></div>
                <div className="mt-1 text-[10px] text-slate-500">{item.hint}</div>
              </button>
            ))}
          </div>
        </aside>

        <section className="order-1 min-w-0 space-y-4 md:order-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 md:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h1 className="font-black">مساحة تصميم الصفحة</h1><p className="text-xs text-slate-500">ابدأ من صفحة فارغة ثم أضف العناصر بالترتيب الذي تريده.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{blocks.length} بلوك</span></div>
            <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDrop(e)} className="min-h-[310px] rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 md:p-5">
              {blocks.length === 0 ? <div className="grid min-h-[270px] place-items-center text-center"><div><div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-white text-3xl text-slate-300 shadow-sm">＋</div><div className="font-bold text-slate-600">الصفحة فارغة</div><p className="mt-1 text-xs text-slate-400">اسحب بلوكاً من المكتبة وأفلته هنا</p></div></div> : (
                <div className="space-y-3">
                  {blocks.map((block, index) => {
                    const item = catalog.find((x) => x.type === block.type)!;
                    return <div key={block.id} draggable onDragStart={() => setDragging(block.id)} onDragEnd={() => setDragging(null)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.stopPropagation(); handleDrop(e, index); }} onClick={() => setSelectedId(block.id)} className={`group relative cursor-grab rounded-xl border p-4 shadow-sm transition ${selectedId === block.id ? "border-blue-500 ring-2 ring-blue-100" : "border-slate-200"}`} style={{ color: block.textColor, backgroundColor: block.backgroundColor }}>
                      <div className="mb-2 flex items-center justify-between gap-2"><span className="text-[10px] font-bold text-blue-700">{item.label} · اسحب لإعادة الترتيب</span><button onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }} className="rounded-lg px-2 py-1 text-xs text-red-600 hover:bg-red-50">حذف ×</button></div>
                      {block.type === "header" ? <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"><strong>{block.title}</strong><span className="text-xs text-slate-500">{block.text}</span></div> :
                       block.type === "hero" ? <div className="rounded-xl bg-gradient-to-l from-blue-50 to-indigo-50 px-5 py-8"><h2 className="text-2xl font-black">{block.title}</h2><p className="mt-2 text-sm text-slate-600">{block.text}</p><span className="mt-4 inline-block rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white">تسوق الآن</span></div> :
                       block.type === "products" ? <div><h3 className="font-black">{block.title}</h3><div className="mt-3 grid grid-cols-3 gap-2">{[1,2,3].map((n) => <div key={n} className="rounded-lg border p-2"><div className="h-16 rounded bg-slate-100"/><div className="mt-2 text-xs">منتج {n}</div></div>)}</div></div> :
                       block.type === "image" ? <div className="rounded-lg bg-slate-100 p-8 text-center text-sm text-slate-500">▧ مساحة صورة · {block.text}</div> :
                       block.type === "features" ? <div><h3 className="font-bold">{block.title}</h3><div className="mt-3 flex flex-wrap gap-2">{block.text.split("·").map((v, i) => <span key={i} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{v}</span>)}</div></div> :
                       block.type === "footer" ? <div className="rounded-lg bg-slate-900 p-5 text-center text-white"><strong>{block.title}</strong><p className="mt-1 text-xs text-slate-300">{block.text}</p></div> :
                       block.type === "spacer" ? <div className="grid h-12 place-items-center rounded border border-dashed text-xs text-slate-400">مسافة فارغة</div> :
                       <div className="py-4"><h3 className="font-bold">{block.title}</h3><p className="mt-2 text-sm text-slate-600">{block.text}</p>{block.type === "button" && <span className="mt-3 inline-block rounded-lg bg-blue-700 px-4 py-2 text-xs text-white">زر إجراء</span>}</div>}
                    </div>;
                  })}
                </div>
              )}
              <div className="mt-3 rounded-lg border border-dashed border-slate-200 py-2 text-center text-[10px] text-slate-400">أفلت البلوك هنا لإضافته في نهاية الصفحة</div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="mb-3 font-black">خصائص العنصر</h2>
              {selected ? <div className="space-y-3"><label className="block text-xs font-bold">العنوان<input value={selected.title} onChange={(e) => updateSelected("title", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"/></label><label className="block text-xs font-bold">النص / الوصف<textarea value={selected.text} onChange={(e) => updateSelected("text", e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"/></label><div className="rounded-xl border border-slate-200 p-3"><div className="mb-3 text-xs font-black">طيف الألوان الدائري</div><div className="mb-3 grid grid-cols-2 gap-2"><button onClick={() => setColorTarget("textColor")} className={`rounded-lg border p-2 text-xs font-bold ${colorTarget === "textColor" ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}>لون النص</button><button onClick={() => setColorTarget("backgroundColor")} className={`rounded-lg border p-2 text-xs font-bold ${colorTarget === "backgroundColor" ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}>لون الخلفية</button></div><div className="flex items-center gap-4"><div role="button" aria-label="اختر لوناً من الطيف" onClick={pickWheelColor} className="h-36 w-36 shrink-0 cursor-crosshair rounded-full border-4 border-white shadow-lg" style={{ background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }} /><div className="min-w-0 flex-1 space-y-2 text-xs"><div className="font-bold">اللون المحدد</div><div className="h-9 rounded-lg border border-slate-200" style={{ backgroundColor: selected[colorTarget] }} /><div dir="ltr" className="break-all text-slate-500">{selected[colorTarget]}</div><button onClick={() => updateSelected(colorTarget, colorTarget === "textColor" ? "#172033" : "#ffffff")} className="rounded-lg border border-slate-200 px-3 py-2 font-bold">إعادة اللون الافتراضي</button></div></div><p className="mt-2 text-[10px] text-slate-500">اضغط على اللون المطلوب داخل الدائرة لتطبيقه.</p></div><button onClick={() => removeBlock(selected.id)} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">حذف العنصر المحدد</button></div> : <div className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-400">اختر بلوكاً من مساحة التصميم لتعديل خصائصه.</div>}
            </div>
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#101827] text-white">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 p-3"><div><div className="font-bold">الكود الناتج تلقائياً</div><div className="text-[10px] text-slate-400">يتحدث مع كل إضافة أو تعديل أو حذف</div></div><div className="flex gap-1"><button onClick={() => setCodeTab("tsx")} className={`rounded-lg px-3 py-2 text-xs ${codeTab === "tsx" ? "bg-white text-slate-900" : "bg-white/10"}`}>TSX</button><button onClick={() => setCodeTab("css")} className={`rounded-lg px-3 py-2 text-xs ${codeTab === "css" ? "bg-white text-slate-900" : "bg-white/10"}`}>CSS</button></div></div>
              <div className="flex items-center justify-between px-3 pt-3"><span className="text-[10px] text-slate-400">{codeTab === "tsx" ? "page.tsx" : "page.css"}</span><button onClick={copyCode} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs">{copied ? "تم النسخ ✓" : "نسخ الكود"}</button></div>
              <pre dir="ltr" className="max-h-[380px] min-h-[190px] overflow-auto whitespace-pre-wrap break-words p-3 text-left text-[11px] leading-6 text-emerald-200">{code}</pre>
              <div className="border-t border-white/10 px-3 py-2 text-[10px] text-slate-400">عند فراغ الصفحة يظهر هيكل فارغ، وعند إضافة بلوك يتولد كوده.</div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
