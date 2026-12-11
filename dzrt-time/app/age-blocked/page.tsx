import Link from "next/link";

export default function AgeBlockedPage() {
  return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f7faf8] px-5 py-10">
    <section className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-sm">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-red-100 text-2xl font-black text-red-700">18−</div>
      <h1 className="mt-5 text-2xl font-black">لا يمكن السماح بالدخول</h1>
      <p className="mt-3 text-sm leading-7 text-gray-600">هذا المتجر مخصص لمن أتم 18 عاماً. لن نطلب منك أي وثيقة أو بيانات إضافية.</p>
      <Link href="/" className="mt-6 inline-flex rounded-xl bg-dzrt-900 px-6 py-3 font-bold text-white">العودة</Link>
    </section>
  </main>;
}
