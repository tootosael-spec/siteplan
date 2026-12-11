"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Shop = { id: string; name: string; city?: string; quantity: number };
type Catalog = {
  product: { name: string; strength?: string; cash_price: number; mada_price: number };
  shops: Shop[];
};

const API = process.env.NEXT_PUBLIC_DZRT_API_URL;
const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function stockState(quantity: number) {
  if (quantity <= 0) return { label: "نفدت الكمية", color: "bg-red-100 text-red-800", dot: "bg-red-500" };
  if (quantity <= 5) return { label: "كمية محدودة", color: "bg-amber-100 text-amber-800", dot: "bg-amber-500" };
  return { label: "متوفر", color: "bg-emerald-100 text-emerald-800", dot: "bg-emerald-500" };
}

export default function HomePage() {
  const router = useRouter();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch(API || "", { cache: "no-store", headers: { apikey: API_KEY || "" } })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "تعذر تحميل المنتجات والمخزون");
        if (!data.product || !Array.isArray(data.shops)) throw new Error("بيانات المتجر غير مكتملة");
        return data as Catalog;
      })
      .then((data) => { if (alive) setCatalog(data); })
      .catch((e) => { if (alive) setError(e instanceof Error ? e.message : "تعذر الاتصال بالمخزون حالياً"); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const product = catalog?.product;
  const totalStock = catalog?.shops.reduce((sum, shop) => sum + Number(shop.quantity || 0), 0) ?? 0;
  const overall = stockState(totalStock);

  return (
    <main dir="rtl" className="min-h-screen bg-white px-4 py-6 text-black sm:px-6">
      <div className="mx-auto max-w-xl">
        <header className="flex items-center justify-between border-b border-gray-100 pb-5">
          <div>
            <p className="text-xs font-bold tracking-widest text-gray-500">DZRT TIME · SHARURAH</p>
            <h1 className="mt-1 text-2xl font-black">المتجر</h1>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-full border border-gray-200 text-xl font-black">D</span>
        </header>

        <section className="py-8 text-center">
          <h2 className="text-xl font-black">منتجاتنا</h2>
          <p className="mt-2 text-sm text-gray-500">اختر المنتج وتأكد من توفره في المحل</p>
        </section>

        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">جارٍ تحميل المنتجات وحالة المخزون...</div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-100 bg-red-50 p-5 text-center text-sm text-red-800">{error}</div>
        ) : product ? (
          <section className="mx-auto max-w-sm text-center">
            <div className="mx-auto grid h-44 w-44 place-items-center rounded-full border-[6px] border-gray-100 bg-gray-50 shadow-sm">
              <div className="grid h-32 w-32 place-items-center rounded-full border border-gray-200 bg-white">
                <span className="text-5xl font-black text-black">D</span>
              </div>
            </div>
            <h3 className="mt-5 text-xl font-black">{product.name}</h3>
            {product.strength && <p className="mt-1 text-sm text-gray-500">{product.strength}</p>}
            <p className="mt-3 text-2xl font-black">{product.cash_price} ر.س</p>
            <div className="mt-3 flex justify-center">
              <span className={"inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold " + overall.color}>
                <span className={"h-2.5 w-2.5 rounded-full " + overall.dot} />
                {overall.label}
              </span>
            </div>

            <div className="mt-7 rounded-2xl border border-gray-100 bg-white p-4 text-right">
              <h4 className="font-black">حالة المخزون حسب المحل</h4>
              <div className="mt-3 divide-y divide-gray-100">
                {catalog!.shops.map((shop) => {
                  const status = stockState(Number(shop.quantity || 0));
                  return (
                    <div key={shop.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <p className="font-bold">{shop.name}</p>
                        {shop.city && <p className="mt-1 text-xs text-gray-500">{shop.city}</p>}
                      </div>
                      <span className={"shrink-0 rounded-full px-3 py-1.5 text-xs font-bold " + status.color}>{status.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button onClick={() => router.push("/login")} className="mt-6 w-full rounded-2xl bg-black px-5 py-4 font-black text-white">
              اطلب الآن
            </button>
            <p className="mt-4 text-xs leading-6 text-gray-500">الدفع عند الاستلام داخل المحل فقط. يشترط أن يكون المستلم 18 عاماً أو أكثر، ويتحقق المحل من العمر قبل التسليم.</p>
          </section>
        ) : null}

        <footer className="mt-12 border-t border-gray-100 pt-5 text-center text-xs text-gray-400">DZRT TIME · SHARURAH</footer>
      </div>
    </main>
  );
}
