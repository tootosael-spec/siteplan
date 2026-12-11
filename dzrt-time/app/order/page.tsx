"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Shop = { id: string; name: string; city: string; quantity: number };
type Catalog = {
  product: { name: string; strength: string; cash_price: number; mada_price: number };
  shops: Shop[];
};

const API = process.env.NEXT_PUBLIC_DZRT_API_URL;
const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export default function OrderPage() {
  const router = useRouter();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [shopId, setShopId] = useState("");
  const [payment, setPayment] = useState<"CASH" | "MADA">("CASH");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch(API || "", { cache: "no-store", headers: { apikey: API_KEY || "" } })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "تعذر تحميل المحلات والمخزون");
        return data as Catalog;
      })
      .then((data) => {
        if (!alive) return;
        setCatalog(data);
        const available = data.shops.find((s) => s.quantity > 0);
        if (available) setShopId(available.id);
      })
      .catch(() => alive && setError("تعذر الاتصال بالمخزون حالياً. حاول مرة أخرى لاحقاً."))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  const selectedShop = catalog?.shops.find((s) => s.id === shopId);
  const price = payment === "CASH" ? catalog?.product.cash_price : catalog?.product.mada_price;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!catalog || !selectedShop || selectedShop.quantity < 1) {
      setError("نفد المنتج في هذا المحل، اختر المحل الآخر.");
      return;
    }
    setSending(true);
    try {
      const response = await fetch(API || "", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: API_KEY || "" },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          shop_id: shopId,
          payment_method: payment,
          age_confirmed: ageConfirmed,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر إنشاء الطلب");
      const order = data.order;
      router.push(
        "/success?code=" + encodeURIComponent(order.order_code) +
        "&shop=" + encodeURIComponent(selectedShop.name) +
        "&payment=" + encodeURIComponent(payment) +
        "&total=" + encodeURIComponent(String(order.total)) +
        "&expires=" + encodeURIComponent(order.reservation_expires_at)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ، حاول مرة أخرى");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-6">
      <div className="mx-auto max-w-lg">
        <Link href="/" className="text-sm font-bold text-dzrt-800">← العودة للمتجر</Link>
        <h1 className="mt-6 text-3xl font-black">احجز للاستلام</h1>
        <p className="mt-2 text-sm leading-6 text-gray-600">اختر المحل وطريقة الدفع، ثم اعرض رمز الحجز عند الاستلام.</p>

        {loading ? (
          <div className="mt-7 rounded-2xl bg-white p-6 text-center text-gray-500">جارٍ تحميل المخزون...</div>
        ) : !catalog ? (
          <div className="mt-7 rounded-2xl bg-white p-6 text-center text-red-700">{error || "المخزون غير متاح حالياً"}</div>
        ) : (
          <form onSubmit={submit} className="mt-7 space-y-5 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="rounded-2xl bg-dzrt-100 p-4">
              <p className="font-black">{catalog.product.name} · {catalog.product.strength}</p>
              <p className="mt-1 text-sm text-gray-600">سعر نقدي {catalog.product.cash_price} ر.س · مدى {catalog.product.mada_price} ر.س</p>
            </div>

            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-bold">الاسم</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} autoComplete="name" className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-dzrt-800" placeholder="اسمك" />
            </div>
            <div>
              <label htmlFor="phone" className="mb-2 block text-sm font-bold">رقم الجوال</label>
              <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" autoComplete="tel" pattern="[0-9+\\s-]{8,20}" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-left outline-none focus:border-dzrt-800" placeholder="05xxxxxxxx" />
            </div>

            <fieldset>
              <legend className="mb-3 text-sm font-bold">اختر محل الاستلام</legend>
              <div className="space-y-3">
                {catalog.shops.map((shop) => (
                  <label key={shop.id} className={"flex cursor-pointer items-center gap-3 rounded-xl border p-4 " + (shopId === shop.id ? "border-dzrt-800 bg-dzrt-100" : "border-gray-200") + (shop.quantity < 1 ? " opacity-60" : "")}>
                    <input type="radio" name="shop" value={shop.id} checked={shopId === shop.id} onChange={() => setShopId(shop.id)} disabled={shop.quantity < 1} required className="h-4 w-4 accent-[#14543d]" />
                    <span className="min-w-0 flex-1"><strong className="block">{shop.name}</strong><small className="text-gray-500">{shop.city}</small></span>
                    <span className="text-xs font-bold">{shop.quantity > 0 ? "متوفر" : "نفد"}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-bold">طريقة الدفع داخل المحل</legend>
              <div className="grid grid-cols-2 gap-3">
                <label className={"rounded-xl border p-4 " + (payment === "CASH" ? "border-dzrt-800 bg-dzrt-100" : "border-gray-200")}>
                  <input type="radio" name="payment" checked={payment === "CASH"} onChange={() => setPayment("CASH")} className="ml-2 accent-[#14543d]" />
                  <span className="font-bold">كاش</span><strong className="mt-1 block text-lg">{catalog.product.cash_price} ر.س</strong>
                </label>
                <label className={"rounded-xl border p-4 " + (payment === "MADA" ? "border-dzrt-800 bg-dzrt-100" : "border-gray-200")}>
                  <input type="radio" name="payment" checked={payment === "MADA"} onChange={() => setPayment("MADA")} className="ml-2 accent-[#14543d]" />
                  <span className="font-bold">مدى</span><strong className="mt-1 block text-lg">{catalog.product.mada_price} ر.س</strong>
                </label>
              </div>
            </fieldset>

            <label className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              <input type="checkbox" checked={ageConfirmed} onChange={(e) => setAgeConfirmed(e.target.checked)} required className="mt-1 h-4 w-4 accent-[#14543d]" />
              <span>أؤكد أن عمري 18 عاماً أو أكثر. يجب إبراز الهوية الأصلية للمحل للتحقق من العمر قبل التسليم.</span>
            </label>

            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

            <div className="flex items-center justify-between rounded-xl border border-gray-100 p-4">
              <span className="text-sm text-gray-600">المبلغ عند الاستلام</span>
              <strong className="text-2xl text-dzrt-900">{price} ر.س</strong>
            </div>
            <button type="submit" disabled={sending || !selectedShop || selectedShop.quantity < 1 || !ageConfirmed} className="w-full rounded-2xl bg-dzrt-900 px-5 py-4 font-black text-white disabled:cursor-not-allowed disabled:bg-gray-300">
              {sending ? "جارٍ إنشاء الحجز..." : "تأكيد الحجز"}
            </button>
            <p className="text-center text-xs leading-5 text-gray-500">الحجز صالح لمدة 24 ساعة. لا يتم الدفع عبر الموقع، ولا يتم التسليم إلا بعد التحقق من العمر والدفع داخل المحل.</p>
          </form>
        )}
      </div>
    </main>
  );
}
