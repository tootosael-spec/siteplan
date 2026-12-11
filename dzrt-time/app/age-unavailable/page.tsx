import Link from "next/link";

export default function AgeUnavailablePage() {
  return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f7faf8] px-5 py-10">
    <section className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-sm">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-100 text-2xl font-black text-amber-800">!</div>
      <h1 className="mt-5 text-2xl font-black">تعذر التحقق من العمر</h1>
      <p className="mt-3 text-sm leading-7 text-gray-600">لم يتوفر تاريخ الميلاد الكامل في حساب Google أو لم تسمح Google بقراءته. لن نسمح بالدخول دون التحقق، ولن نطلب منك اسماً أو جوالاً أو وثيقة.</p>
      <Link href="/order" className="mt-6 inline-flex rounded-xl bg-dzrt-900 px-6 py-3 font-bold text-white">المحاولة مجدداً</Link>
    </section>
  </main>;
}
