import Link from "next/link";

export default function SuccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-5 py-10">
      <section className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-sm">
        <p className="font-bold text-dzrt-800">Dzrt Time · شرورة</p>
        <h1 className="mt-4 text-2xl font-black">رمز الاستلام</h1>
        <p className="mt-2 text-sm text-gray-500">سيظهر رمزك بعد تأكيد الحجز الفعلي.</p>
        <div className="my-7 rounded-2xl bg-dzrt-950 px-5 py-8 text-5xl font-black tracking-[0.2em] text-white">----</div>
        <p className="text-lg font-black">روح للبقالة، ادفع، خذ علبتك</p>
        <p className="mt-3 text-sm leading-6 text-gray-500">اعرض رمز الاستلام على المحل. الدفع داخل المحل فقط.</p>
        <Link href="/" className="mt-7 inline-flex rounded-xl bg-dzrt-900 px-6 py-3 font-bold text-white">العودة للمتجر</Link>
      </section>
    </main>
  );
}
