"use client";
import type { BlockViewProps } from "./types";
export default function Categories({ block, accent = "#6d7df2" }: BlockViewProps) {
 const items=["القسم الأول","القسم الثاني","القسم الثالث","القسم الرابع"];
 return <section><h3 className="text-base font-black">{block.title}</h3><p className="mt-1 text-xs text-slate-500">{block.text}</p><div className="mt-4 grid grid-cols-4 gap-2">{items.map((item,i)=><div key={item} className="text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full text-xl" style={{background:`${accent}18`,color:accent}}>{["✿","◇","♡","✦"][i]}</div><span className="mt-2 block text-[9px] font-bold text-slate-600">{item}</span></div>)}</div></section>;
}
