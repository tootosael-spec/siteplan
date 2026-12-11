import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dzrt Time | شرورة",
  description: "اطلب Dzrt Time - Mint 6mg واستلمه من أقرب محل في شرورة."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
