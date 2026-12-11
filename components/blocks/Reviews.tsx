"use client";
import type { BlockViewProps } from "./types";
export default function Reviews({ block, accent = "#6d7df2" }: BlockViewProps) {
 return <section><h3 className="text-base font-black">{block.title}</h3><p className="mt-1 text-xs text-slate-500">{block.text}</p><div className="mt-3 grid gap-2">{["تجربة رائعة، أنصح بالتعامل معهم","جودة ممتازة وسرعة في التوصيل","خدمة جميلة والمنتجات مميزة"].map((review,i)=><div key={review} className="rounded-xl bg-slate-50 p-3"><div className="text-xs tracking-widest" style={{color:accent}}>★★★★★</div><p className="mt-1 text-[10px] text-slate-600">{review}</p><b className="mt-2 block text-[9px]">عميل سعيد {i+1}</b></div>)}</div></section>;
}
