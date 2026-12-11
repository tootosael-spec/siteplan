import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f7faf8]">
      <header className="bg-dzrt-950 px-5 py-5 text-white">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <div>
            <p className="text-sm text-emerald-200">شرورة</p>
            <h1 className="text-xl font-black">Dzrt Time</h1>
          </div>
          <span className="rounded-full border border-white/20 px-3 py-1 text-xs">استلام من المحل</span>
        </div>
      </header>

      <section className="mx-auto flex max-w-lg flex-col px-5 pb-10 pt-8">
        <div className="flex min-h-[330px] items-center justify-center rounded-[2rem] bg-gradient-to-br from-dzrt-100 to-[#d6e8dc] p-8">
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-40 w-40 items-center justify-center rounded-3xl border border-dzrt-800/10 bg-white shadow-xl">
              <div className="text-center">
                <span className="block text-3xl font-black tracking-tight text-dzrt-900">DZRT</span>
                <span className="mt-1 block text-sm font-bold text-dzrt-800">MINT · 6mg</span>
              </div>
            </div>
            <p className="text-sm font-semibold text-dzrt-800">Dzrt Time - Mint 6mg</p>
          </div>
        </div>

        <div className="py-7">
          <p className="text-sm font-bold text-dzrt-800">منتج واحد · استلام مباشر</p>
          <h2 className="mt-2 text-3xl font-black leading-tight">اطلبها واستلمها من المحل</h2>
          <p className="mt-3 text-sm leading-7 text-gray-600">اختر المحل في شرورة، احصل على رمز الاستلام، ثم ادفع عند وصولك واستلم طلبك.</p>
          <div className="mt-6 flex items-end justify-between rounded-2xl border border-emerald-100 bg-white p-5">
            <div>
              <p className="text-sm text-gray-500">السعر النقدي</p>
              <p className="mt-1 text-3xl font-black text-dzrt-900">16 <span className="text-base">ر.س</span></p>
              <p className="mt-1 text-xs text-gray-500">مدى داخل المحل: 16.15 ر.س</p>
            </div>
            <span className="rounded-xl bg-dzrt-100 px-3 py-2 text-xs font-bold text-dzrt-900">الدفع عند الاستلام</span>
          </div>
          <Link href="/order" className="mt-5 flex min-h-14 w-full items-center justify-center rounded-2xl bg-dzrt-900 px-5 text-lg font-black text-white shadow-lg shadow-emerald-950/15 transition hover:bg-dzrt-800">
            اطلب الآن
          </Link>
          <p className="mt-4 text-center text-xs leading-6 text-gray-500">الطلب للحسابات المستوفية للسن النظامي فقط. لا يوجد دفع إلكتروني عبر الموقع.</p>
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-white px-5 py-6 text-center text-xs text-gray-500">
        موثق في معروف - Dzrt Time
      </footer>
    </main>
  );
}
