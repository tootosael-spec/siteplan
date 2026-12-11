"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type BlockType = "header" | "hero" | "text" | "products" | "button" | "image" | "features" | "footer" | "spacer";
type Device = "mobile" | "tablet" | "desktop";
type Tech = "next" | "next-tailwind" | "react" | "react-tailwind" | "html" | "vue";
type Block = {
  id: string; type: BlockType; title: string; text: string; textColor: string; backgroundColor: string;
  fontSize: number; fontFamily: string; align: "right" | "center" | "left";
  padding: number; radius: number; shadow: boolean; opacity: number; hidden: boolean; href: string; imageUrl: string;
};
type SavedComponent = { id: string; name: string; block: Block };
type StudioPage = { id: string; name: string; blocks: Block[] };
type ExportFile = { name: string; content: string };

const STORAGE_KEY = "template-studio-v3";
const catalog: { type: BlockType; label: string; icon: string; hint: string; title: string; text: string }[] = [
  { type: "header", label: "رأس الصفحة", icon: "▤", hint: "الشعار وروابط التنقل", title: "متجري", text: "الرئيسية · المنتجات · تواصل معنا" },
  { type: "hero", label: "قسم ترحيبي", icon: "✦", hint: "عنوان رئيسي ووصف وزر", title: "اكتشف مجموعتنا الجديدة", text: "منتجات مختارة بعناية لتجربة تسوق أفضل." },
  { type: "text", label: "نص ومحتوى", icon: "T", hint: "عنوان وفقرة تعريفية", title: "عن المتجر", text: "نقدم لك منتجات مميزة بجودة عالية وخدمة موثوقة." },
  { type: "products", label: "شبكة المنتجات", icon: "▦", hint: "بطاقات منتجات", title: "منتجاتنا المميزة", text: "اكتشف أحدث المنتجات" },
  { type: "button", label: "زر إجراء", icon: "▣", hint: "دعوة لاتخاذ إجراء", title: "ابدأ التسوق الآن", text: "تسوق الآن" },
  { type: "image", label: "صورة", icon: "▧", hint: "صورة مع وصف", title: "صورة مميزة", text: "أضف وصف الصورة هنا" },
  { type: "features", label: "مميزات", icon: "◇", hint: "مزايا الخدمة", title: "لماذا تختارنا؟", text: "جودة مضمونة · شحن سريع · دعم متواصل" },
  { type: "footer", label: "تذييل الصفحة", icon: "▱", hint: "معلومات وحقوق النشر", title: "متجري", text: "جميع الحقوق محفوظة © 2026" },
  { type: "spacer", label: "مسافة فاصلة", icon: "↕", hint: "مساحة بين الأقسام", title: "مسافة", text: " " },
];
const palettes = [
  ["#172033", "#ffffff", "#2457c5", "#eaf1ff", "#0f766e", "#ecfdf5"],
  ["#29245d", "#f1edff", "#5546c7", "#fff0ed", "#e96854", "#fff7e8"],
  ["#163b32", "#e7f7f1", "#16866e", "#f5f1e8", "#b7791f", "#fffaf0"],
  ["#202938", "#f3f4f6", "#475569", "#e2e8f0", "#0f172a", "#f8fafc"],
];
const makeBlock = (type: BlockType): Block => {
  const item = catalog.find((x) => x.type === type)!;
  return { id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${type}-${Date.now()}-${Math.random()}`, type, title: item.title, text: item.text, textColor: "#172033", backgroundColor: "#ffffff", fontSize: 16, fontFamily: "Arial, sans-serif", align: "right", padding: 24, radius: 14, shadow: false, opacity: 100, hidden: false, href: "#", imageUrl: "" };
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const styleFor = (b: Block) => `color:${b.textColor};background:${b.backgroundColor};font-size:${b.fontSize}px;font-family:${b.fontFamily};text-align:${b.align};padding:${b.padding}px;border-radius:${b.radius}px;opacity:${b.opacity / 100};${b.shadow ? "box-shadow:0 8px 24px #17203318;" : ""}`;
function blockHtml(b: Block, pageLinks: string[] = []) {
  const title = esc(b.title), body = esc(b.text), style = styleFor(b);
  switch (b.type) {
    case "header": return `<header class="site-header" style="${style}"><strong>${title}</strong><nav>${body.split("·").map((x, i) => `<a href="${pageLinks[i] || "#"}">${x.trim()}</a>`).join(" ")}</nav></header>`;
    case "hero": return `<section class="hero" style="${style}"><h1>${title}</h1><p>${body}</p><a class="primary-button" href="${esc(b.href)}">تسوق الآن</a></section>`;
    case "text": return `<section class="text-section" style="${style}"><h2>${title}</h2><p>${body}</p></section>`;
    case "products": return `<section class="products" style="${style}"><h2>${title}</h2><p>${body}</p><div class="product-grid">${[1,2,3].map(n => `<article class="product-card"><div class="product-image"></div><strong>منتج ${n}</strong><span>99 ر.س</span></article>`).join("")}</div></section>`;
    case "button": return `<section class="action-section" style="${style}"><a class="primary-button" href="${esc(b.href)}">${body || title}</a></section>`;
    case "image": return `<figure class="image-section" style="${style}">${b.imageUrl ? `<img src="${esc(b.imageUrl)}" alt="${body}" />` : '<div class="image-placeholder">مساحة الصورة</div>'}<figcaption>${body || title}</figcaption></figure>`;
    case "features": return `<section class="features" style="${style}"><h2>${title}</h2><div class="feature-list">${body.split("·").map(x => `<span>${x.trim()}</span>`).join("")}</div></section>`;
    case "footer": return `<footer class="site-footer" style="${style}"><strong>${title}</strong><p>${body}</p></footer>`;
    default: return '<div class="spacer" aria-hidden="true"></div>';
  }
}
const css = `:root{font-family:Arial,sans-serif;color:#172033;background:#fff}*{box-sizing:border-box}body{margin:0}.page{max-width:1200px;margin:auto;padding:24px}.site-header{display:flex;justify-content:space-between;gap:20px;align-items:center}.site-header nav{display:flex;gap:18px;flex-wrap:wrap}.site-header a{color:inherit;text-decoration:none}.hero{padding:64px 7%;background:linear-gradient(120deg,#eef3ff,#f4f8ff)}.hero h1{font-size:clamp(30px,5vw,52px);margin:0 0 14px}.hero p,.text-section p,.products p{line-height:1.9;color:#64748b}.primary-button{display:inline-block;margin-top:18px;padding:13px 22px;border-radius:10px;background:#2457c5;color:white;text-decoration:none;font-weight:bold}.text-section,.products,.features{padding:38px 4%}.product-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:20px}.product-card{display:grid;gap:10px;padding:14px;border:1px solid #e5e7eb;border-radius:14px}.product-image,.image-placeholder{min-height:150px;border-radius:10px;background:linear-gradient(135deg,#e9edfa,#f3f5fa)}.product-card span{color:#2457c5}.image-section img{width:100%;height:auto;display:block;border-radius:inherit}.action-section{padding:24px 4%}.image-section{margin:24px 4%}.feature-list{display:flex;flex-wrap:wrap;gap:12px;margin-top:18px}.feature-list span{padding:14px 18px;border-radius:12px;background:#f5f7fb}.site-footer{margin-top:30px;padding:30px;text-align:center;color:white;background:#172033}.spacer{height:56px}@media(max-width:640px){.page{padding:12px}.site-header{align-items:flex-start;flex-direction:column}.product-grid{grid-template-columns:1fr}.hero{padding:42px 22px}}`;
function jsxForBlocks(pageBlocks: Block[], pageLinks: string[] = []) {
  const jsx = pageBlocks.filter(b => !b.hidden).map((b, index) => {
    const common = `style={{color:${JSON.stringify(b.textColor)},backgroundColor:${JSON.stringify(b.backgroundColor)},fontSize:${b.fontSize},fontFamily:${JSON.stringify(b.fontFamily)},textAlign:${JSON.stringify(b.align)},padding:${b.padding},borderRadius:${b.radius},opacity:${b.opacity / 100},boxShadow:${b.shadow ? '"0 8px 24px #17203318"' : '"none"'}}}`;
    const t = esc(b.title), d = esc(b.text);
    if (b.type === "header") return `<header ${common}><strong>${t}</strong><nav>${d.split("·").map((x, i) => `<a href="${pageLinks[i] || "#"}">${x.trim()}</a>`).join(" ")}</nav></header>`;
    if (b.type === "hero") return `<section ${common}><h1>${t}</h1><p>${d}</p><a href=${JSON.stringify(b.href)}>تسوق الآن</a></section>`;
    if (b.type === "image") return `<figure ${common}>${b.imageUrl ? `<img src=${JSON.stringify(b.imageUrl)} alt=${JSON.stringify(d)} />` : "<div className='image-placeholder'>مساحة الصورة</div>"}<figcaption>${d}</figcaption></figure>`;
    if (b.type === "button") return `<section ${common}><a href=${JSON.stringify(b.href)}>${d || t}</a></section>`;
    if (b.type === "spacer") return "<div className='spacer' />";
    if (b.type === "products") return `<section ${common}><h2>${t}</h2><p>${d}</p><div className="product-grid">{[1,2,3].map(n => <article className="product-card" key={n}><div className="product-image" /><strong>{"منتج " + n}</strong><span>99 ر.س</span></article>)}</div></section>`;
    if (b.type === "features") return `<section ${common}><h2>${t}</h2><div className="feature-list">${d.split("·").map((x,i) => <span key={i}>{x.trim()}</span>)}</div></section>`;
    if (b.type === "footer") return `<footer ${common}><strong>${t}</strong><p>${d}</p></footer>`;
    return `<section ${common}><h2>${t}</h2><p>${d}</p></section>`;
  }).join("\n      ");
  return jsx;
}
function makeFiles(blocks: Block[], tech: Tech, projectName: string, projectPages: StudioPage[] = []): ExportFile[] {
  const allPages = projectPages.length ? projectPages : [{ id: "home", name: "الرئيسية", blocks }];
  const pagePaths = allPages.map((_, index) => index === 0 ? "/" : "/page-" + (index + 1));
  const pageLinks = pagePaths;
  const spaPageLinks = pagePaths.map(path => path === "/" ? "#/" : "#" + path);
  const safeName = projectName.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") || "template-project";
  const readme = (kind: string) => "# " + projectName + "\n\nمشروع " + kind + " مولّد بواسطة Template Studio.\n\nشغّل npm install ثم npm run dev.\n";
  if (tech === "html") {
    const slug = (name: string, index: number) => index === 0 ? "index" : (name.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06ff-]+/g, "-").replace(/^-+|-+$/g, "") || "page-" + (index + 1));
    const used = new Set<string>();
    const slugs = allPages.map((page, index) => {
      const base = slug(page.name, index);
      let candidate = base, suffix = 2;
      while (used.has(candidate)) candidate = base + "-" + suffix++;
      used.add(candidate);
      return candidate;
    });
    const pageFiles = allPages.map((page, index) => {
      const nested = index > 0;
      const links = slugs.map((item, linkIndex) => nested ? (linkIndex === 0 ? "../index.html" : item + ".html") : (linkIndex === 0 ? "index.html" : "pages/" + item + ".html"));
      const pageHtml = page.blocks.filter(b => !b.hidden).map(b => blockHtml(b, links)).join("\n");
      const cssPath = nested ? "../styles.css" : "styles.css";
      const jsPath = nested ? "../app.js" : "app.js";
      const content = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(page.name || projectName) + '</title><link rel="stylesheet" href="' + cssPath + '"></head><body><main class="page">' + pageHtml + '</main><script src="' + jsPath + '" defer></script></body></html>';
      return { name: index === 0 ? "index.html" : "pages/" + slugs[index] + ".html", content };
    });
    return [...pageFiles, { name: "styles.css", content: css }, { name: "app.js", content: 'document.documentElement.classList.add("template-studio-ready");\n// أضف تفاعلات مشروعك هنا.\n' }, { name: "README.md", content: readme("HTML متعدد الصفحات") + "\nعدد الصفحات: " + allPages.length + "\nالصفحة الرئيسية: index.html\n" }];
  }
  if (tech === "vue") {
    const pageContents = allPages.map((page, index) => ({
      path: pagePaths[index],
      html: page.blocks.filter(b => !b.hidden).map(b => blockHtml(b, spaPageLinks)).join("\n")
    }));
    const content = \`import { ref, onMounted, onUnmounted } from "vue";
const pages = \${JSON.stringify(pageContents)};
const currentHtml = ref("");
const updatePage = () => {
  const rawPath = window.location.hash.replace(/^#/, "") || "/";
  const currentPath = rawPath.length > 1 && rawPath.endsWith("/") ? rawPath.slice(0, -1) : rawPath;
  currentHtml.value = (pages.find(page => page.path === currentPath) || pages[0]).html;
};
onMounted(() => { updatePage(); window.addEventListener("hashchange", updatePage); });
onUnmounted(() => window.removeEventListener("hashchange", updatePage));\`;

    return [
      { name: "src/App.vue", content: '<template><main class="page"><div v-html="currentHtml"></div></main></template>\n<script setup>\n' + content + '\n</script>\n<style>' + css + '</style>\n' },
      { name: "src/main.js", content: 'import { createApp } from "vue"; import App from "./App.vue"; createApp(App).mount("#app");' },
      { name: "index.html", content: '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(projectName) + '</title></head><body><div id="app"></div><script type="module" src="/src/main.js"></script></body></html>' },
      { name: "vite.config.js", content: 'import { defineConfig } from "vite"; import vue from "@vitejs/plugin-vue"; export default defineConfig({ plugins: [vue()] });' },
      { name: "package.json", content: JSON.stringify({ name: safeName, version: "1.0.0", scripts: { dev: "vite", build: "vite build" }, dependencies: { vue: "^3.5.0" }, devDependencies: { vite: "^6.0.0", "@vitejs/plugin-vue": "^5.2.0" } }, null, 2) },
      { name: "README.md", content: readme("Vue 3 متعدد الصفحات") + "\nعدد الصفحات: " + allPages.length + "\n" },
    ];
  }
  const reactCases = allPages.map((page, index) => 'if (path === ' + JSON.stringify(pagePaths[index]) + ') return <main className="page">\n' + jsxForBlocks(page.blocks, spaPageLinks) + '\n</main>;').join("\n");
  const reactComponent = 'import { useEffect, useState } from "react";\nimport "./styles.css";\nexport default function App() { const [path, setPath] = useState(() => window.location.hash.replace(/^#/, "") || "/"); useEffect(() => { const update = () => setPath(window.location.hash.replace(/^#/, "") || "/"); window.addEventListener("hashchange", update); return () => window.removeEventListener("hashchange", update); }, []); ' + reactCases + ' return <main className="page">\n' + jsxForBlocks(allPages[0].blocks, spaPageLinks) + '\n</main>; }\n';

  const reactFiles: ExportFile[] = [
    { name: "src/App.tsx", content: reactComponent },
    { name: "src/main.tsx", content: 'import React from "react"; import { createRoot } from "react-dom/client"; import App from "./App"; createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);' },
    { name: "src/styles.css", content: css },
    { name: "index.html", content: '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(projectName) + '</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>' },
    { name: "vite.config.ts", content: 'import { defineConfig } from "vite"; import react from "@vitejs/plugin-react"; export default defineConfig({ plugins: [react()] });' },
    { name: "tsconfig.json", content: JSON.stringify({ compilerOptions: { target: "ES2020", useDefineForClassFields: true, lib: ["ES2020", "DOM", "DOM.Iterable"], allowJs: false, skipLibCheck: true, esModuleInterop: true, allowSyntheticDefaultImports: true, strict: true, forceConsistentCasingInFileNames: true, module: "ESNext", moduleResolution: "Bundler", resolveJsonModule: true, isolatedModules: true, noEmit: true, jsx: "react-jsx" }, include: ["src"] }, null, 2) },
    { name: "package.json", content: JSON.stringify({ name: safeName, version: "1.0.0", type: "module", scripts: { dev: "vite", build: "tsc --noEmit && vite build" }, dependencies: { react: "^18.3.1", "react-dom": "^18.3.1" }, devDependencies: { vite: "^6.0.0", typescript: "^5.7.2", "@vitejs/plugin-react": "^4.3.4", "@types/react": "^18.3.12", "@types/react-dom": "^18.3.1" } }, null, 2) },
    { name: "README.md", content: readme("React وTypeScript متعدد الصفحات") + "\nعدد الصفحات: " + allPages.length + "\nالمسارات: " + pagePaths.join(", ") + "\n" },
  ];
  const nextFiles: ExportFile[] = [
    ...allPages.map((page, index) => ({
      name: index === 0 ? "app/page.tsx" : "app/page-" + (index + 1) + "/page.tsx",
      content: '"use client";\nexport default function Page() { return <main className="page">\n' + jsxForBlocks(page.blocks, pageLinks) + '\n</main>; }\n'
    })),
    { name: "app/globals.css", content: css },
    { name: "app/layout.tsx", content: 'import "./globals.css";\nexport const metadata = { title: ' + JSON.stringify(projectName) + ' };\nexport default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ar" dir="rtl"><body>{children}</body></html>; }' },
    { name: "tsconfig.json", content: JSON.stringify({ compilerOptions: { target: "ES2017", lib: ["dom", "dom.iterable", "esnext"], allowJs: true, skipLibCheck: true, strict: true, noEmit: true, esModuleInterop: true, module: "esnext", moduleResolution: "bundler", resolveJsonModule: true, isolatedModules: true, jsx: "preserve", incremental: true, plugins: [{ name: "next" }] }, include: ["next-env.d.ts", ".next/types/**/*.ts", "**/*.ts", "**/*.tsx"], exclude: ["node_modules"] }, null, 2) },
    { name: "next-env.d.ts", content: '/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n' },
    { name: "package.json", content: JSON.stringify({ name: safeName, version: "1.0.0", scripts: { dev: "next dev", build: "next build", start: "next start" }, dependencies: { next: "14.2.25", react: "^18.3.1", "react-dom": "^18.3.1" }, devDependencies: { typescript: "^5.7.2", "@types/node": "^20.17.10", "@types/react": "^18.3.12", "@types/react-dom": "^18.3.1" } }, null, 2) },
    { name: "README.md", content: readme("Next.js وTypeScript متعدد الصفحات") + "\nعدد الصفحات: " + allPages.length + "\nالمسارات: " + pagePaths.join(", ") + "\n" },
  ];
  const tailwindFiles: ExportFile[] = [
    { name: "tailwind.config.ts", content: 'import type { Config } from "tailwindcss"; export default { content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"], theme: { extend: {} }, plugins: [] } satisfies Config;' },
    { name: "postcss.config.js", content: 'export default { plugins: { tailwindcss: {}, autoprefixer: {} } };' },
    { name: "src/tailwind.css", content: '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' },
  ];
  if (tech === "react-tailwind") {
    const files = reactFiles.filter(x => x.name !== "package.json").map(x => x.name === "src/main.tsx" ? { ...x, content: 'import "./tailwind.css";\n' + x.content } : x);
    return [...files, ...tailwindFiles, { name: "package.json", content: JSON.stringify({ name: safeName, version: "1.0.0", type: "module", scripts: { dev: "vite", build: "tsc --noEmit && vite build" }, dependencies: { react: "^18.3.1", "react-dom": "^18.3.1" }, devDependencies: { vite: "^6.0.0", typescript: "^5.7.2", "@vitejs/plugin-react": "^4.3.4", "@types/react": "^18.3.12", "@types/react-dom": "^18.3.1", tailwindcss: "^3.4.17", postcss: "^8.4.49", autoprefixer: "^10.4.20" } }, null, 2) }];
  }
  if (tech === "next-tailwind") {
    const files = nextFiles.filter(x => x.name !== "package.json").map(x => x.name === "app/globals.css" ? { ...x, content: '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' + x.content } : x);
    return [...files, { name: "tailwind.config.ts", content: 'import type { Config } from "tailwindcss"; export default { content: ["./app/**/*.{js,ts,jsx,tsx}", "./pages/**/*.{js,ts,jsx,tsx}"], theme: { extend: {} }, plugins: [] } satisfies Config;' }, { name: "postcss.config.js", content: 'module.exports = { plugins: { tailwindcss: {}, autoprefixer: {} } };' }, { name: "package.json", content: JSON.stringify({ name: safeName, version: "1.0.0", scripts: { dev: "next dev", build: "next build", start: "next start" }, dependencies: { next: "14.2.25", react: "^18.3.1", "react-dom": "^18.3.1" }, devDependencies: { typescript: "^5.7.2", "@types/node": "^20.17.10", "@types/react": "^18.3.12", "@types/react-dom": "^18.3.1", tailwindcss: "^3.4.17", postcss: "^8.4.49", autoprefixer: "^10.4.20" } }, null, 2) }, { name: "README.md", content: readme("Next.js وTailwind متعدد الصفحات") }];
  }
  return tech === "next" ? nextFiles : reactFiles;
}
async function optimizeImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("يرجى اختيار ملف صورة.");
  if (file.size > 8 * 1024 * 1024) throw new Error("حجم الصورة أكبر من 8 ميجابايت.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("تعذر تجهيز الصورة في المتصفح.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

function downloadText(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
function crc32(bytes: Uint8Array) {
  let crc = -1;
  bytes.forEach((byte) => { crc ^= byte; for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0); });
  return (crc ^ -1) >>> 0;
}
async function downloadZip(files: ExportFile[]) {
  const enc = new TextEncoder(), local: Uint8Array[] = [], central: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = enc.encode(file.name), data = enc.encode(file.content), crc = crc32(data);
    const lh = new Uint8Array(30 + name.length + data.length), lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true); lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, name.length, true); lh.set(name, 30); lh.set(data, 30 + name.length); local.push(lh);
    const ch = new Uint8Array(46 + name.length), cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true); cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true); ch.set(name, 46); central.push(ch); offset += lh.length;
  }
  const centralSize = central.reduce((n, x) => n + x.length, 0), end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
  const parts = [...local, ...central, end];
  const archive = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let cursor = 0; parts.forEach(part => { archive.set(part, cursor); cursor += part.length; });
  const blob = new Blob([archive.buffer as ArrayBuffer], { type: "application/zip" });
  const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = "template-studio-project.zip"; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function Home() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [pages, setPages] = useState<StudioPage[]>([{ id: "home", name: "الرئيسية", blocks: [] }]);
  const [activePageId, setActivePageId] = useState("home");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [tech, setTech] = useState<Tech>("next");
  const [projectName, setProjectName] = useState("مشروعي الجديد");
  const [codeFile, setCodeFile] = useState(0);
  const [copied, setCopied] = useState(false);
  const [colorTarget, setColorTarget] = useState<"textColor" | "backgroundColor">("textColor");
  const [showCode, setShowCode] = useState(false);
  const [savedComponents, setSavedComponents] = useState<SavedComponent[]>([]);
  const [saveState, setSaveState] = useState("لم يتم الحفظ بعد");
  const [past, setPast] = useState<Block[][]>([]);
  const [future, setFuture] = useState<Block[][]>([]);
  const [ready, setReady] = useState(false);
  const [imageStatus, setImageStatus] = useState("");
  const [confirmDeletePage, setConfirmDeletePage] = useState(false);
  const selected = blocks.find(b => b.id === selectedId) ?? null;
  const files = useMemo(() => makeFiles(blocks, tech, projectName, pages.map(page => page.id === activePageId ? { ...page, blocks } : page)), [blocks, tech, projectName, pages, activePageId]);
  const currentFile = files[Math.min(codeFile, files.length - 1)];
  const frameWidth = device === "mobile" ? "390px" : device === "tablet" ? "768px" : "100%";
  const previewBlocks = blocks.filter(b => !b.hidden);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (Array.isArray(data.pages) && data.pages.length) { setPages(data.pages); const active = data.pages.find((p: StudioPage) => p.id === data.activePageId) || data.pages[0]; setActivePageId(active.id); setBlocks(Array.isArray(active.blocks) ? active.blocks : []); } else if (Array.isArray(data.blocks)) { setBlocks(data.blocks); setPages([{ id: "home", name: "الرئيسية", blocks: data.blocks }]); }
        if (typeof data.projectName === "string") setProjectName(data.projectName);
        if (Array.isArray(data.savedComponents)) setSavedComponents(data.savedComponents);
      }
    } catch { /* ignore invalid local draft */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    setPages(old => {
      const index = old.findIndex(page => page.id === activePageId);
      if (index < 0 || old[index].blocks === blocks) return old;
      const next = old.slice();
      next[index] = { ...old[index], blocks };
      return next;
    });
  }, [blocks, activePageId, ready]);
  useEffect(() => {
    if (!ready) return;
    setSaveState("جارٍ الحفظ…");
    const timer = window.setTimeout(() => {
      try { const savedPages = pages.map(page => page.id === activePageId ? { ...page, blocks } : page); localStorage.setItem(STORAGE_KEY, JSON.stringify({ blocks, pages: savedPages, activePageId, projectName, savedComponents })); setSaveState("تم الحفظ تلقائياً ✓"); }
      catch { setSaveState("تعذر الحفظ في هذا المتصفح"); }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [blocks, pages, activePageId, projectName, savedComponents, ready]);

  function addPage() {
    const page = { id: `page-${Date.now()}`, name: `صفحة جديدة ${pages.length + 1}`, blocks: [] as Block[] };
    setPages(old => [...old, page]); setActivePageId(page.id); setBlocks([]); setSelectedId(null); setPast([]); setFuture([]); setConfirmDeletePage(false);
  }
  function switchPage(id: string) {
    if (id === activePageId) return;
    const page = pages.find(x => x.id === id); if (!page) return;
    setActivePageId(id); setBlocks(page.blocks); setSelectedId(null); setPast([]); setFuture([]); setConfirmDeletePage(false);
  }
  function renamePage(name: string) { setPages(old => old.map(page => page.id === activePageId ? { ...page, name } : page)); }
  function deletePage() {
    if (pages.length <= 1) return;
    const next = pages.filter(page => page.id !== activePageId);
    if (next.length === pages.length || !next.length) return;
    setPages(next); setActivePageId(next[0].id); setBlocks(next[0].blocks); setSelectedId(null); setPast([]); setFuture([]); setConfirmDeletePage(false);
  }
  function changeBlocks(next: Block[]) {
    setPast(old => [...old.slice(-39), blocks]);
    setFuture([]);
    setBlocks(next);
  }
  function undo() {
    if (!past.length) return;
    setFuture(old => [blocks, ...old]); setBlocks(past[past.length - 1]); setPast(old => old.slice(0, -1));
  }
  function redo() {
    if (!future.length) return;
    setPast(old => [...old, blocks]); setBlocks(future[0]); setFuture(old => old.slice(1));
  }
  function addBlock(type: BlockType, at = blocks.length) {
    const block = makeBlock(type), next = [...blocks]; next.splice(at, 0, block); changeBlocks(next); setSelectedId(block.id);
  }
  function updateSelected(key: keyof Block, value: string | number | boolean) {
    if (!selectedId) return;
    changeBlocks(blocks.map(b => b.id === selectedId ? { ...b, [key]: value } : b));
  }
  function removeBlock(id: string) { changeBlocks(blocks.filter(b => b.id !== id)); if (selectedId === id) setSelectedId(null); }
  function duplicateBlock(id: string) {
    const index = blocks.findIndex(b => b.id === id); if (index < 0) return;
    const copy = { ...blocks[index], id: `${id}-copy-${Date.now()}`, title: blocks[index].title + " - نسخة" };
    const next = [...blocks]; next.splice(index + 1, 0, copy); changeBlocks(next); setSelectedId(copy.id);
  }
  function moveBlock(id: string, direction: -1 | 1) {
    const from = blocks.findIndex(b => b.id === id), to = from + direction;
    if (from < 0 || to < 0 || to >= blocks.length) return;
    const next = [...blocks]; [next[from], next[to]] = [next[to], next[from]]; changeBlocks(next);
  }
  function handleDrop(e: React.DragEvent<HTMLDivElement>, targetIndex?: number) {
    e.preventDefault(); if (!dragging) return;
    if (dragging.startsWith("new:")) { addBlock(dragging.slice(4) as BlockType, targetIndex ?? blocks.length); }
    else {
      const from = blocks.findIndex(b => b.id === dragging);
      if (from >= 0) { const next = [...blocks]; const [moved] = next.splice(from, 1); let to = targetIndex ?? next.length; if (from < to) to--; next.splice(Math.max(0, to), 0, moved); changeBlocks(next); }
    }
    setDragging(null);
  }
  function pickWheelColor(e: React.MouseEvent<HTMLDivElement>) {
    if (!selectedId) return;
    const rect = e.currentTarget.getBoundingClientRect(), x = e.clientX - rect.left - rect.width / 2, y = e.clientY - rect.top - rect.height / 2;
    const hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
    updateSelected(colorTarget, `hsl(${Math.round(hue)} 85% 48%)`);
  }
  async function copyCode() {
    try { await navigator.clipboard.writeText(currentFile.content); setCopied(true); window.setTimeout(() => setCopied(false), 1400); }
    catch { setCopied(false); }
  }
  function saveAsComponent() {
    if (!selected) return;
    setSavedComponents(old => [...old, { id: `saved-${Date.now()}`, name: selected.title || "مكوّن محفوظ", block: { ...selected, id: `saved-${Date.now()}` } }]);
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f3f5fa] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-3 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-[1700px] flex-wrap items-center justify-between gap-3">
          <div><div className="text-lg font-black">Template Studio <span className="text-blue-600">✦</span></div><div className="text-xs text-slate-500">استوديو تصميم وتوليد المشاريع</div></div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">{saveState}</span>
            <button onClick={undo} disabled={!past.length} className="rounded-lg border px-3 py-2 text-xs disabled:opacity-30">↶ تراجع</button>
            <button onClick={redo} disabled={!future.length} className="rounded-lg border px-3 py-2 text-xs disabled:opacity-30">↷ إعادة</button>
            <button onClick={() => setShowCode(v => !v)} className="rounded-lg border px-3 py-2 text-xs">{showCode ? "إخفاء الكود" : "عرض الكود"}</button>
            <button onClick={() => { if (window.confirm("هل تريد تفريغ الصفحة الحالية؟")) { changeBlocks([]); setSelectedId(null); } }} className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600">تفريغ الصفحة</button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1700px] gap-4 p-3 xl:grid-cols-[230px_minmax(0,1fr)_300px]">
        <aside className="order-2 rounded-2xl border border-slate-200 bg-white p-3 xl:order-1">
          <h2 className="mb-1 text-sm font-black">مكتبة المكونات</h2><p className="mb-3 text-[11px] leading-5 text-slate-500">اضغط لإضافة العنصر، أو اسحبه إلى مساحة التصميم.</p>
          <div className="grid grid-cols-2 gap-2 xl:grid-cols-1">
            {catalog.map(item => <button key={item.type} draggable onDragStart={() => setDragging("new:" + item.type)} onDragEnd={() => setDragging(null)} onClick={() => addBlock(item.type)} className="rounded-xl border border-slate-200 p-3 text-right hover:border-blue-400 hover:bg-blue-50"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-lg text-blue-700">{item.icon}</span><b className="text-xs">{item.label}</b></div><small className="mt-1 block text-[10px] text-slate-500">{item.hint}</small></button>)}
          </div>
          <div className="mt-5 border-t pt-4"><h3 className="mb-2 text-xs font-black">مكتبتي المحفوظة</h3>
            {savedComponents.length === 0 ? <p className="text-[10px] text-slate-400">احفظ أي عنصر من خصائصه ليظهر هنا.</p> : savedComponents.map(item => <div key={item.id} className="mb-2 flex items-center gap-1"><button onClick={() => { const copy = { ...item.block, id: `saved-copy-${Date.now()}` }; changeBlocks([...blocks, copy]); setSelectedId(copy.id); }} className="min-w-0 flex-1 truncate rounded-lg bg-slate-50 p-2 text-right text-[11px]">{item.name} ＋</button><button onClick={() => setSavedComponents(old => old.filter(x => x.id !== item.id))} className="px-2 text-xs text-red-500">×</button></div>)}
          </div>
        </aside>

        <section className="order-1 min-w-0 space-y-4 xl:order-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="mb-3 flex items-center justify-between gap-2"><div><h2 className="text-sm font-black">صفحات المشروع</h2><p className="text-[10px] text-slate-500">كل صفحة لها تصميم وعناصر مستقلة</p></div><button onClick={addPage} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white">＋ صفحة جديدة</button></div>
            <div className="flex flex-wrap gap-2">{pages.map(page => <button key={page.id} onClick={() => switchPage(page.id)} className={`rounded-lg border px-3 py-2 text-xs ${page.id === activePageId ? "border-blue-600 bg-blue-50 font-black text-blue-700" : "border-slate-200 bg-white"}`}>{page.name} <span className="text-[10px] text-slate-400">({page.blocks.length})</span></button>)}</div>
            <div className="mt-3 flex flex-wrap items-center gap-2"><label className="text-[11px] font-bold">اسم الصفحة الحالية</label><input value={pages.find(page => page.id === activePageId)?.name || ""} onChange={e => renamePage(e.target.value)} className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-xs"/>{confirmDeletePage ? <><span className="text-[10px] font-bold text-red-600">تأكيد حذف هذه الصفحة؟</span><button disabled={pages.length <= 1} onClick={deletePage} className="rounded-lg bg-red-600 px-3 py-2 text-xs text-white disabled:opacity-30">تأكيد الحذف</button><button onClick={() => setConfirmDeletePage(false)} className="rounded-lg border px-3 py-2 text-xs">إلغاء</button></> : <button disabled={pages.length <= 1} onClick={() => setConfirmDeletePage(true)} className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600 disabled:opacity-30">حذف الصفحة</button>}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3 md:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div><input aria-label="اسم المشروع" value={projectName} onChange={e => setProjectName(e.target.value)} className="w-52 rounded-lg border border-slate-200 px-3 py-2 text-sm font-black" /><p className="mt-1 text-[10px] text-slate-500">صفحة {pages.findIndex(page => page.id === activePageId) + 1} · {blocks.length} عنصر</p></div>
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
                {(["mobile","tablet","desktop"] as Device[]).map(d => <button key={d} onClick={() => setDevice(d)} className={`rounded-lg px-3 py-2 text-[11px] ${device === d ? "bg-white font-black shadow-sm" : "text-slate-500"}`}>{d === "mobile" ? "جوال" : d === "tablet" ? "تابلت" : "كمبيوتر"}</button>)}
              </div>
            </div>
            <div className="overflow-auto rounded-xl border-2 border-dashed border-slate-300 bg-slate-100 p-2 md:p-4" onDragOver={e => e.preventDefault()} onDrop={e => handleDrop(e)}>
              <div className="mx-auto min-h-[390px] bg-white shadow-sm transition-all" style={{ width: frameWidth, maxWidth: "100%" }}>
                <div className="min-h-[390px] space-y-2 p-3 md:p-4">
                  {previewBlocks.length === 0 ? <div className="grid min-h-[340px] place-items-center text-center"><div><div className="text-4xl text-slate-300">＋</div><b className="text-sm text-slate-500">ابدأ بصفحة فارغة</b><p className="mt-1 text-xs text-slate-400">أضف مكوناتك من المكتبة</p></div></div> : previewBlocks.map((b, index) => {
                    const meta = catalog.find(x => x.type === b.type)!;
                    return <div key={b.id} draggable onDragStart={() => setDragging(b.id)} onDragEnd={() => setDragging(null)} onDragOver={e => e.preventDefault()} onDrop={e => { e.stopPropagation(); handleDrop(e, index); }} onClick={() => setSelectedId(b.id)} className={`relative cursor-pointer border p-3 transition ${selectedId === b.id ? "border-blue-500 ring-2 ring-blue-200" : "border-transparent hover:border-slate-300"}`} style={{ color: b.textColor, backgroundColor: b.backgroundColor, fontSize: b.fontSize, fontFamily: b.fontFamily, textAlign: b.align, padding: b.padding, borderRadius: b.radius, opacity: b.opacity / 100, boxShadow: b.shadow ? "0 8px 24px #17203318" : "none" }}>
                      <div className="mb-2 flex items-center justify-between gap-2 text-[10px]"><span className="rounded bg-white/80 px-2 py-1 text-slate-600">{meta.label}</span><span className="text-slate-400">#{index + 1}</span></div>
                      {b.type === "header" ? <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"><strong>{b.title}</strong><span className="text-xs">{b.text}</span></div> :
                       b.type === "hero" ? <div className="rounded-xl bg-gradient-to-l from-blue-50 to-indigo-50 px-4 py-7"><h2 className="text-2xl font-black">{b.title}</h2><p className="mt-2 text-sm text-slate-600">{b.text}</p><span className="mt-4 inline-block rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white">تسوق الآن</span></div> :
                       b.type === "products" ? <div><h3 className="font-black">{b.title}</h3><p className="mt-1 text-xs">{b.text}</p><div className="mt-3 grid grid-cols-3 gap-2">{[1,2,3].map(n => <div key={n} className="rounded-lg border p-2"><div className="h-16 rounded bg-slate-100"/><div className="mt-2 text-xs">منتج {n}</div></div>)}</div></div> :
                       b.type === "image" ? <div>{b.imageUrl ? <img src={b.imageUrl} alt={b.text} className="max-h-56 w-full rounded-lg object-cover"/> : <div className="rounded-lg bg-slate-100 p-8 text-center text-sm text-slate-500">▧ مساحة صورة</div>}<p className="mt-2 text-xs">{b.text}</p></div> :
                       b.type === "features" ? <div><h3 className="font-bold">{b.title}</h3><div className="mt-3 flex flex-wrap gap-2">{b.text.split("·").map((v,i) => <span key={i} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{v}</span>)}</div></div> :
                       b.type === "footer" ? <div className="rounded-lg bg-slate-900 p-5 text-center text-white"><strong>{b.title}</strong><p className="mt-1 text-xs text-slate-300">{b.text}</p></div> :
                       b.type === "spacer" ? <div className="grid h-12 place-items-center rounded border border-dashed text-xs text-slate-400">مسافة فارغة</div> :
                       <div className="py-3"><h3 className="font-bold">{b.title}</h3><p className="mt-2 text-sm">{b.text}</p>{b.type === "button" && <a href={b.href} onClick={e => e.preventDefault()} className="mt-3 inline-block rounded-lg bg-blue-700 px-4 py-2 text-xs text-white">{b.text || b.title}</a>}</div>}
                    </div>;
                  })}
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-black">توليد المشروع</h2><select value={tech} onChange={e => { setTech(e.target.value as Tech); setCodeFile(0); }} className="rounded-lg border px-3 py-2 text-xs"><option value="next">Next.js + TypeScript</option><option value="next-tailwind">Next.js + Tailwind</option><option value="react">React + TypeScript</option><option value="react-tailwind">React + Tailwind</option><option value="html">HTML + CSS + JavaScript</option><option value="vue">Vue 3</option></select></div>
            <div className="flex flex-wrap gap-2"><button onClick={() => downloadText(currentFile.name.split("/").pop() || "file.txt", currentFile.content)} className="rounded-lg border px-3 py-2 text-xs">تنزيل الملف المحدد</button><button onClick={() => downloadZip(files)} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white">تنزيل المشروع ZIP ({files.length} ملفات)</button><button onClick={copyCode} className="rounded-lg border px-3 py-2 text-xs">{copied ? "تم النسخ ✓" : "نسخ الملف"}</button></div>
            {showCode && <div className="mt-3 overflow-hidden rounded-xl bg-[#101827] text-white"><div className="flex flex-wrap gap-1 border-b border-white/10 p-2">{files.map((f,i) => <button key={f.name} onClick={() => setCodeFile(i)} className={`rounded-lg px-2 py-1 text-[10px] ${codeFile === i ? "bg-white text-slate-900" : "bg-white/10"}`}>{f.name}</button>)}</div><pre dir="ltr" className="max-h-[360px] overflow-auto whitespace-pre-wrap break-words p-3 text-left text-[10px] leading-5 text-emerald-200">{currentFile.content}</pre></div>}
            <p className="mt-2 text-[10px] text-slate-500">يُصدّر المشروع جميع صفحاته في ملف ZIP واحد، مع ربط التنقل بينها تلقائياً حسب التقنية المختارة.</p>
          </div>
        </section>

        <aside className="order-3 space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-3">
            <h2 className="mb-3 text-sm font-black">الطبقات</h2>
            {blocks.length === 0 ? <p className="text-xs text-slate-400">ستظهر عناصر الصفحة هنا.</p> : <div className="space-y-1">{blocks.map((b,i) => <div key={b.id} className={`flex items-center gap-1 rounded-lg border p-2 ${selectedId === b.id ? "border-blue-400 bg-blue-50" : "border-slate-100"}`}><button onClick={() => setSelectedId(b.id)} className="min-w-0 flex-1 truncate text-right text-[11px] font-bold">{i+1}. {catalog.find(x=>x.type===b.type)?.label} · {b.title}</button><button title="إظهار/إخفاء" onClick={() => changeBlocks(blocks.map(x => x.id===b.id ? {...x,hidden:!x.hidden}:x))} className="px-1 text-xs">{b.hidden ? "◉" : "◌"}</button><button title="للأعلى" onClick={() => moveBlock(b.id,-1)} className="px-1 text-xs">↑</button><button title="للأسفل" onClick={() => moveBlock(b.id,1)} className="px-1 text-xs">↓</button><button title="نسخ" onClick={() => duplicateBlock(b.id)} className="px-1 text-xs">⧉</button></div>)}</div>}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-black">خصائص العنصر</h2>{selected && <button onClick={saveAsComponent} className="rounded-lg bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">حفظ كمكوّن</button>}</div>
            {selected ? <div className="space-y-3">
              <label className="block text-[11px] font-bold">العنوان<input value={selected.title} onChange={e=>updateSelected("title",e.target.value)} className="mt-1 w-full rounded-lg border p-2 text-xs"/></label>
              <label className="block text-[11px] font-bold">النص / الوصف<textarea value={selected.text} onChange={e=>updateSelected("text",e.target.value)} rows={3} className="mt-1 w-full rounded-lg border p-2 text-xs"/></label>
              <label className="block text-[11px] font-bold">رابط الزر<input value={selected.href} onChange={e=>updateSelected("href",e.target.value)} dir="ltr" className="mt-1 w-full rounded-lg border p-2 text-xs"/></label>
              {selected.type === "image" && <div className="space-y-2">
                <label className="block text-[11px] font-bold">رفع صورة من الهاتف<input type="file" accept="image/*" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setImageStatus("جارٍ تجهيز الصورة…");try{const data=await optimizeImage(file);updateSelected("imageUrl",data);setImageStatus("تمت إضافة الصورة وحفظها مع المشروع ✓");}catch(err){setImageStatus(err instanceof Error?err.message:"تعذر رفع الصورة");}e.currentTarget.value="";}} className="mt-1 w-full rounded-lg border bg-white p-2 text-[11px]"/></label>
                <p className="text-[10px] text-slate-500">يدعم الصور حتى 8 ميجابايت، ويضغطها تلقائياً لتناسب التخزين والتصدير.</p>
                {imageStatus && <p className="text-[10px] text-blue-700">{imageStatus}</p>}
                <label className="block text-[11px] font-bold">أو رابط الصورة<input value={selected.imageUrl.startsWith("data:")?"":selected.imageUrl} onChange={e=>updateSelected("imageUrl",e.target.value)} dir="ltr" placeholder="https://..." className="mt-1 w-full rounded-lg border p-2 text-xs"/></label>
                {selected.imageUrl && <button onClick={()=>{updateSelected("imageUrl","");setImageStatus("");}} className="rounded-lg border border-red-200 px-3 py-1 text-[10px] text-red-600">إزالة الصورة</button>}
              </div>}
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] font-bold">حجم الخط<input type="number" min="10" max="72" value={selected.fontSize} onChange={e=>updateSelected("fontSize",Math.max(10,Math.min(72,Number(e.target.value))))} className="mt-1 w-full rounded-lg border p-2"/></label>
                <label className="text-[11px] font-bold">المحاذاة<select value={selected.align} onChange={e=>updateSelected("align",e.target.value)} className="mt-1 w-full rounded-lg border p-2"><option value="right">يمين</option><option value="center">وسط</option><option value="left">يسار</option></select></label>
                <label className="text-[11px] font-bold">الحواف<input type="range" min="0" max="40" value={selected.radius} onChange={e=>updateSelected("radius",Number(e.target.value))} className="mt-2 w-full"/></label>
                <label className="text-[11px] font-bold">المسافة الداخلية<input type="range" min="0" max="80" value={selected.padding} onChange={e=>updateSelected("padding",Number(e.target.value))} className="mt-2 w-full"/></label>
              </div>
              <label className="block text-[11px] font-bold">الخط<select value={selected.fontFamily} onChange={e=>updateSelected("fontFamily",e.target.value)} className="mt-1 w-full rounded-lg border p-2"><option value="Arial, sans-serif">Arial</option><option value="Tahoma, sans-serif">Tahoma</option><option value="Georgia, serif">Georgia</option><option value="Verdana, sans-serif">Verdana</option><option value="system-ui, sans-serif">System UI</option></select></label>
              <label className="block text-[11px] font-bold">الشفافية {selected.opacity}%<input type="range" min="20" max="100" value={selected.opacity} onChange={e=>updateSelected("opacity",Number(e.target.value))} className="mt-2 w-full"/></label>
              <label className="flex items-center gap-2 text-[11px] font-bold"><input type="checkbox" checked={selected.shadow} onChange={e=>updateSelected("shadow",e.target.checked)}/> ظل للعنصر</label>
              <div className="rounded-xl border p-2"><div className="mb-2 text-[11px] font-black">طيف الألوان الدائري</div><div className="mb-2 grid grid-cols-2 gap-1"><button onClick={()=>setColorTarget("textColor")} className={`rounded-lg border p-2 text-[10px] ${colorTarget==="textColor"?"border-blue-500 bg-blue-50":""}`}>لون النص</button><button onClick={()=>setColorTarget("backgroundColor")} className={`rounded-lg border p-2 text-[10px] ${colorTarget==="backgroundColor"?"border-blue-500 bg-blue-50":""}`}>الخلفية</button></div><div className="flex items-center gap-3"><div role="button" aria-label="اختر لوناً" onClick={pickWheelColor} className="h-24 w-24 shrink-0 cursor-crosshair rounded-full border-4 border-white shadow-lg" style={{background:"conic-gradient(red,yellow,lime,cyan,blue,magenta,red)"}}/><div className="min-w-0 flex-1"><input type="color" value={selected[colorTarget].startsWith("#")?selected[colorTarget]:"#2457c5"} onChange={e=>updateSelected(colorTarget,e.target.value)} className="h-9 w-full"/><div dir="ltr" className="mt-1 break-all text-[10px] text-slate-500">{selected[colorTarget]}</div></div></div></div>
              <div className="rounded-xl border p-2"><div className="mb-2 text-[11px] font-black">مجموعات ألوان جاهزة</div>{palettes.map((p,i)=><div key={i} className="mb-2 flex gap-1">{p.map(c=><button key={c} title={c} onClick={()=>updateSelected(colorTarget,c)} className="h-7 flex-1 rounded-md border" style={{background:c}}/>)}</div>)}</div>
              <div className="grid grid-cols-2 gap-2"><button onClick={()=>duplicateBlock(selected.id)} className="rounded-lg border p-2 text-[11px]">نسخ العنصر</button><button onClick={()=>removeBlock(selected.id)} className="rounded-lg bg-red-50 p-2 text-[11px] text-red-700">حذف العنصر</button></div>
            </div> : <div className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-400">اختر عنصراً من المعاينة أو الطبقات لتعديل خصائصه.</div>}
          </section>
        </aside>
      </div>
      <footer className="pb-5 text-center text-[10px] text-slate-400">Template Studio · حفظ تلقائي على هذا الجهاز</footer>
    </main>
  );
}
