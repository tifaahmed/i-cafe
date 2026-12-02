import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = { title: "iCafe — لوحة التحكم", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
