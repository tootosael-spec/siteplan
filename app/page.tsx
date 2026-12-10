import Link from "next/link";

export default function Home() {
  return (
    <main style={{ maxWidth: 600, margin: "12vh auto", padding: 20, textAlign: "center" }}>
      <section className="panel">
        <h1 style={{ fontSize: 42 }}>SitePlan</h1>
        <h2>مخطط موقع</h2>
        <p>ارسم مخطط موقعك بإصبعك واحفظ كل صفحة باسمها.</p>
        <Link className="btn" href="/create">إنشاء مخطط جديد</Link>
        <p style={{ marginTop: 24 }}>
          <Link href="/dashboard">دخول الإدارة</Link>
        </p>
      </section>
    </main>
  );
}