import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./admin.css";

export const metadata: Metadata = { title: "iCafe — لوحة التحكم", robots: { index: false, follow: false } };

export default async function AdminRoot({ children }: { children: React.ReactNode }) {
  const theme = (await cookies()).get("ic_theme")?.value === "dark" ? "dark" : "light";
  return (
    <html lang="ar" dir="rtl" data-theme={theme} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
