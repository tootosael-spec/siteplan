import Link from "next/link";

type Props = {
  searchParams: {
    code?: string;
    shop?: string;
    payment?: string;
    total?: string;
    expires?: string;
  };
};

export default function SuccessPage({ searchParams }: Props) {
  const code = searchParams.code;
  const shop = searchParams.shop;
  const payment = searchParams.payment === "MADA" ? "مدى" : "كاش";
  const total = searchParams.total;
  const expiryText = searchParams.expires
    ? new Date(searchParams.expires).toLocaleString("ar-SA")
    : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-5 py-10">
      <section className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-sm">
        <p className="font-bold text-dzrt-800">Dzrt Time · شرورة</p>
        <div className="mx-auto mt-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-800">✓</div>
        <h1 className="mt-4 text-2xl font-black">تم إنشاء حجزك</h1>
        <p className="mt-2 text-sm text-gray-500">اعرض رمز الحجز للمحل عند وصولك.</p>
        {code ? (
          <div className="my-7 rounded-2xl bg-dzrt-950 px-5 py-8 text-5xl font-black tracking-[0.2em] text-white">{code}</div>
        ) : (
          <div className="my-7 rounded-2xl bg-gray-100 px-5 py-8 text-xl font-bold text-gray-500">لا يوجد رمز حجز</div>
        )}
        <div className="space-y-2 rounded-2xl bg-gray-50 p-4 text-right text-sm">
          <p><span className="text-gray-500">المحل: </span><strong>{shop || "—"}</strong></p>
          <p><span className="text-gray-500">طريقة الدفع: </span><strong>{payment}</strong></p>
          <p><span className="text-gray-500">المبلغ عند الاستلام: </span><strong>{total ? total + " ر.س" : "—"}</strong></p>
          {expiryText && <p><span className="text-gray-500">ينتهي الحجز: </span><strong>{expiryText}</strong></p>}
        </div>
        <p className="mt-5 text-base font-black">ادفع داخل المحل واستلم بعد التحقق من العمر</p>
        <p className="mt-2 text-xs leading-6 text-gray-500">هذا حجز وليس إثبات دفع. لا ترسل أي مبلغ مسبقاً.</p>
        <Link href="/" className="mt-7 inline-flex rounded-xl bg-dzrt-900 px-6 py-3 font-bold text-white">العودة للمتجر</Link>
      </section>
    </main>
  );
}
