import Link from "next/link";

export default function Home() {
  return (
    <main className="landing">
      <nav className="topbar">
        <Link href="/" className="brand"><span className="brand-mark">S</span><span>SitePlan<small>مخطط موقع</small></span></Link>
        <Link href="/dashboard" className="admin-link">دخول الإدارة</Link>
      </nav>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><i /> مساحة أفكارك تبدأ من هنا</span>
          <h1>حوّل فكرتك إلى<br/><em>مخطط واضح.</em></h1>
          <p>ارسم مخطط موقعك بسهولة من جوالك. أضف الصفحات، احفظ عملك، وشاركه كصور مع فريقك.</p>
          <Link className="primary-cta" href="/create">ابدأ مخططك الآن <span>←</span></Link>
          <div className="trust-line"><span>✦</span> بسيط · سريع · يعمل من الجوال</div>
        </div>
        <div className="hero-art" aria-label="معاينة مخطط مرسوم">
          <div className="art-glow"/>
          <div className="paper-card">
            <div className="paper-head"><span>مخطط المشروع</span><b>SitePlan</b></div>
            <div className="sketch">
              <div className="sketch-room room-a"><span>المدخل</span><i/></div>
              <div className="sketch-room room-b"><span>مساحة العمل</span><i/></div>
              <div className="sketch-room room-c"><span>المستودع</span><i/></div>
              <div className="sketch-line"/>
            </div>
            <div className="paper-foot"><span/> رسم توضيحي لمساحة الموقع</div>
          </div>
          <div className="floating-note">✎ ارسم بحرية</div>
        </div>
      </section>
      <section className="feature-strip">
        <article><span className="feature-icon">✎</span><div><b>ارسم بإصبعك</b><small>مساحة رسم حرة وسهلة</small></div></article>
        <article><span className="feature-icon">▤</span><div><b>رتّب صفحاتك</b><small>احفظ كل صفحة باسمها</small></div></article>
        <article><span className="feature-icon">↗</span><div><b>شارك عملك</b><small>أرسل المخططات كصور PNG</small></div></article>
      </section>
      <footer className="site-footer">SitePlan <span>·</span> مخططاتك تبدأ بخطوة</footer>
    </main>
  );
}