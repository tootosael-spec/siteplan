"use client";
import type { BlockViewProps } from "./types";
export default function WhyUs({ block, accent = "#6d7df2" }: BlockViewProps) {
 const items=[["🚚","توصيل سريع"],["✦","جودة مضمونة"],["⌁","دفع آمن"]];
 return <section><h3 className="text-base font-black">{block.title}</h3><p className="mt-1 text-xs text-slate-500">{block.text}</p><div className="mt-4 grid grid-cols-3 gap-2">{items.map(([icon,label])=><div key={label} className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-2xl" style={{color:accent}}>{icon}</div><b className="mt-2 block text-[9px]">{label}</b></div>)}</div></section>;
}
