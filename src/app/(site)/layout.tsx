import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getGroup, getNav } from "@/lib/content";
import { getUiTexts } from "@/lib/ui-text";
import { UiTextProvider } from "@/components/UiText";
import { getScripts } from "@/lib/site-extras";

export function generateMetadata(): Metadata {
  const site = getGroup("site");
  return { title: site.title, description: site.description };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="dir--rtl">
      <head>
        <meta name="theme-color" content="#291c17" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
        {getScripts("head").map((x) => <script key={x.id} dangerouslySetInnerHTML={{ __html: x.code }} />)}
      </head>
      <body className="hdt-page-type-index">
        <UiTextProvider texts={getUiTexts()}>
        <Header menu={getNav("header")} logo={getGroup("site").logo} />
        <main id="MainContent" className="content-for-layout focus-none" role="main" tabIndex={-1}>{children}</main>
        <Footer />
        </UiTextProvider>
        {getScripts("body_end").map((x) => <script key={x.id} dangerouslySetInnerHTML={{ __html: x.code }} />)}
      </body>
    </html>
  );
}
