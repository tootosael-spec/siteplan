import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SitePlan - مخطط موقع", description: "منصة تخطيط صفحات المواقع", manifest: "/manifest.json", applicationName: "SitePlan" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}