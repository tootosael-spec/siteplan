import Link from "next/link";

const shops = [
  { id: "noor", name: "بقالة نور الحزام", area: "شرورة" },
  { id: "rkn", name: "ركن الكيف", area: "شرورة" }
];

export default function OrderPage() {
  return (
    <main className="min-h-screen bg-[#f7faf8] px-5 py-6">
      <div className="mx-auto max-w-lg">
        <Link href="/" className="text-sm font-bold text-dzrt-800">← العودة للمتجر</Link>
        <h1 className="mt-6 text-3xl font-black">بيانات الطلب</h1>
        <p className="mt-2 text-sm leading-6 text-gray-600">أدخل بيانات التواصل واختر المحل الذي تريد الاستلام منه.</p>

        <form className="mt-7 space-y-5 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-bold">الاسم</label>
            <input id="name" name="name" required autoComplete="name" className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-dzrt-800" placeholder="اسمك" />
          </div>
          <div>
            <label htmlFor="phone" className="mb-2 block text-sm font-bold">رقم الجوال</label>
            <input id="phone" name="phone" required inputMode="tel" autoComplete="tel" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-left outline-none focus:border-dzrt-800" placeholder="05xxxxxxxx" />
          </div>
          <div>
            <label htmlFor="id-number" className="mb-2 block text-sm font-bold">رقم الهوية</label>
            <input id="id-number" name="id-number" required inputMode="numeric" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-left outline-none focus:border-dzrt-800" placeholder="رقم الهوية" />
            <p className="mt-2 text-xs leading-5 text-gray-500">لن نعرض رقم الهوية في رمز الاستلام. يجب إتمام التحقق من العمر بطريقة نظامية قبل تفعيل الطلب.</p>
          </div>
          <fieldset>
            <legend className="mb-3 text-sm font-bold">اختر محل الاستلام</legend>
            <div className="space-y-3">
              {shops.map((shop, index) => (
                <label key={shop.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 has-[:checked]:border-dzrt-800 has-[:checked]:bg-dzrt-100">
                  <input type="radio" name="shop" value={shop.id} required defaultChecked={index === 0} className="h-4 w-4 accent-[#14543d]" />
                  <span><strong className="block">{shop.name}</strong><small className="text-gray-500">{shop.area}</small></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">الدفع نقداً أو عبر جهاز مدى داخل المحل فقط. لا تدفع عبر هذا الموقع.</div>
          <button type="button" disabled className="w-full rounded-2xl bg-gray-300 px-5 py-4 font-black text-gray-600">سيتم تفعيل تأكيد الطلب بعد ربط الحجز والمخزون</button>
        </form>
      </div>
    </main>
  );
}
