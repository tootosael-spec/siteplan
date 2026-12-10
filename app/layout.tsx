import "./globals.css";
import ServiceWorker from "./service-worker";
export const metadata = {
  title: "Template Studio | ورشة القوالب",
  description: "استوديو شخصي لاختيار تصاميم صفحات الويب وتوليد الأكواد الجاهزة.",
  manifest: "/manifest.json",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}<ServiceWorker /></body></html>;
}