"use client";
import type { BlockViewProps } from "./types";
export default function Hero({ block, accent = "#6d7df2", dark = false }: BlockViewProps) {
  return <section className={`overflow-hidden rounded-2xl ${dark ? "bg-[#29251f] text-white" : "bg-slate-50 text-slate-900"}`}>
    <div className="grid min-h-44 grid-cols-2">
      <div className="flex flex-col justify-center p-4 sm:p-6"><span className="text-[10px] font-bold" style={{color:accent}}>اكتشف مجموعتنا</span><h3 className="mt-2 text-xl font-black">{block.title}</h3><p className="mt-2 text-xs leading-5 opacity-70">{block.text}</p><button className="mt-4 w-fit rounded-full px-4 py-2 text-[10px] font-bold text-white" style={{background:accent}}>{block.buttonText}</button></div>
      <div className="min-h-40 bg-slate-200" style={block.image ? {backgroundImage:`url(${block.image})`,backgroundSize:"cover",backgroundPosition:"center"} : {background:"linear-gradient(135deg,#dbeafe,#e9d5ff)"}}>{!block.image && <div className="grid h-full min-h-40 place-items-center text-5xl text-white/80">✦</div>}</div>
    </div>
  </section>;
}
