"use client";
import type { BlockViewProps } from "./types";
export default function Products({ block, accent = "#6d7df2" }: BlockViewProps) {
 return <section><div className="flex items-center justify-between"><h3 className="text-base font-black">{block.title}</h3><span className="text-[10px]" style={{color:accent}}>عرض الكل</span></div><p className="mt-1 text-xs text-slate-500">{block.text}</p><div className="mt-3 grid grid-cols-2 gap-2">{[1,2,3,4].map(n=><div key={n} className="rounded-xl border border-slate-100 p-2"><div className="grid h-20 place-items-center rounded-lg bg-gradient-to-br from-slate-100 to-indigo-50 text-3xl">✧</div><b className="mt-2 block text-[10px]">منتج مميز {n}</b><span className="mt-1 block text-[9px] font-bold" style={{color:accent}}>٩٩ ر.س</span></div>)}</div></section>;
}
