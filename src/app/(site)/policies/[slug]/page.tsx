import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pg = getPage((await params).slug);
  return pg ? { title: `${pg.title} | iCafe`, description: pg.meta_description ?? undefined } : {};
}

// Content comes from the dashboard's "pages" table (trusted editors only); it is HTML on purpose.
export default async function ContentPage({ params }: Props) {
  const pg = getPage((await params).slug);
  if (!pg) notFound();
  return <div className="ic-content-page" style={{ paddingTop: 110 }} dangerouslySetInnerHTML={{ __html: pg.body }} />;
}
