import Link from "next/link";

export default function Home() {
  return (
    <main className="landing">
      <nav className="topbar">
        <Link href="/" className="brand"><span className="brand-mark">S</span><span>SitePlan<small>تصميم واجهات المواقع</small></span></Link>
        <Link href="/dashboard" className="admin-link">دخول الإدارة</Link>
      </nav>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><i /> مساحة أفكارك تبدأ من هنا</span>
          <h1>حوّل فكرتك إلى<br/><em>واجهة احترافية.</em></h1>
          <p>اختر قوالب واجهات جاهزة، خصّص الصفحات واحفظ تصاميمك كبيانات منظمة، ثم صدّرها بصور PNG.</p>
          <Link className="primary-cta" href="/create">ابدأ مخططك الآن <span>←</span></Link>
          <div className="trust-line"><span>✦</span> بسيط · سريع · يعمل من الجوال</div>
        </div>
        <div className="hero-art" aria-label="معاينة واجهات متجر">
          <div className="art-glow"/>
          <div className="paper-card">
            <div className="paper-head"><span>معاينة التصاميم</span><b>SitePlan</b></div>
            <div className="sketch" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,padding:12,background:"#f2f7f5",height:235}}>
              <div style={{border:"1.5px solid #78a99f",borderRadius:7,background:"#fff",padding:8,display:"flex",flexDirection:"column",gap:6}}>
                <b style={{fontSize:10,color:"#26766d"}}>الرئيسية</b><div style={{height:42,borderRadius:4,background:"#dceee8",display:"grid",placeItems:"center",fontSize:9,color:"#54877b"}}>واجهة المتجر</div><div style={{height:5,width:"75%",background:"#dce8e4",borderRadius:5}}/><div style={{display:"flex",gap:5}}><i style={{height:25,flex:1,background:"#e8f1ee",borderRadius:3}}/><i style={{height:25,flex:1,background:"#e8f1ee",borderRadius:3}}/></div>
              </div>
              <div style={{border:"1.5px solid #78a99f",borderRadius:7,background:"#fff",padding:8,display:"flex",flexDirection:"column",gap:6}}>
                <b style={{fontSize:10,color:"#26766d"}}>المنتجات</b><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>{[1,2,3,4].map(n=><i key={n} style={{height:36,background:"#e4efeb",borderRadius:4}}/>)}</div><div style={{height:5,width:"65%",background:"#dce8e4",borderRadius:5}}/>
              </div>
              <div style={{border:"1.5px solid #78a99f",borderRadius:7,background:"#fff",padding:8,display:"flex",flexDirection:"column",gap:6}}>
                <b style={{fontSize:10,color:"#26766d"}}>العروض</b><div style={{height:35,borderRadius:4,background:"#f4e9d6"}}/><div style={{height:5,width:"80%",background:"#dce8e4",borderRadius:5}}/>
              </div>
              <div style={{border:"1.5px solid #78a99f",borderRadius:7,background:"#fff",padding:8,display:"flex",flexDirection:"column",gap:6}}>
                <b style={{fontSize:10,color:"#26766d"}}>تواصل معنا</b><div style={{height:25,borderRadius:4,background:"#e4efeb"}}/><div style={{height:18,borderRadius:4,background:"#dceee8"}}/>
              </div>
            </div>
            <div className="paper-foot"><span/> نماذج لواجهات متجر إلكتروني</div>
          </div>
          <div className="floating-note">▤ اختر قالبك</div>
        </div>
      </section>
      <section className="feature-strip">
        <article><span className="feature-icon">✎</span><div><b>قوالب واجهات</b><small>اختر التصميم المناسب لكل صفحة</small></div></article>
        <article><span className="feature-icon">▤</span><div><b>خصّص صفحاتك</b><small>عدّل المحتوى ورتّب الأقسام</small></div></article>
        <article><span className="feature-icon">↗</span><div><b>صدّر تصميمك</b><small>شارك الصفحات بصور PNG</small></div></article>
      </section>
      <footer className="site-footer">SitePlan <span>·</span> واجهاتك تبدأ باختيارك<br/><small style={{display:"block",marginTop:7}}>© جميع الحقوق محفوظة · من تصميم المهندس علي بن منيف النهدي</small></footer>
    </main>
  );
}