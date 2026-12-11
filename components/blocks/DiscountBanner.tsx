"use client";
import type { BlockViewProps } from "./types";
export default function DiscountBanner({ block, accent = "#6d7df2" }: BlockViewProps) {
 return <section className="rounded-2xl p-5 text-white" style={{background:`linear-gradient(115deg,${accent},#252b55)`}}><span className="text-[10px] font-bold opacity-80">عرض لفترة محدودة</span><h3 className="mt-2 text-xl font-black">{block.title}</h3><p className="mt-1 text-xs opacity-90">{block.text}</p><button className="mt-4 rounded-full bg-white px-4 py-2 text-[10px] font-black" style={{color:accent}}>{block.buttonText}</button></section>;
}
