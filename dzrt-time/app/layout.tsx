import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dzrt Time | شرورة",
  description: "احجز Dzrt Time - Mint 6mg بعد التحقق من الفئة العمرية عبر Google واستلمه من المحل."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
