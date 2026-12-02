import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { channelHref, getChannels, mapSrc } from "@/lib/site-extras";
import { CHANNEL_KINDS } from "@/lib/entities";
import { getUiTexts } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> { const t = getUiTexts(); return { title: t["contact.title"], description: t["contact.meta"] }; }
export default function Contact() {
  const t = getUiTexts();
  const chans = getChannels();
  const kind = Object.fromEntries(CHANNEL_KINDS);
  const maps = chans.map((c) => ({ c, src: mapSrc(c) })).filter((m) => m.src);
  const form = Object.fromEntries(["sent", "name", "email", "phone", "message", "send", "sending"].map((k) => [k, t[`contact.${k}`]]));
  return (
    <div className="ic-wrap" style={{ paddingBlock: "7rem 3rem" }}>
      <h1>{t["contact.title"]}</h1>
      <p>{t["contact.intro"]}</p>
      {chans.length > 0 && <ul>{chans.map((c) => { const h = channelHref(c); return <li key={c.id}><b>{kind[c.kind] ?? c.kind}: </b>{h ? <a href={h} rel="noopener" target={h.startsWith("http") ? "_blank" : undefined}>{c.label}</a> : c.label} <span dir="ltr">{c.kind === "phone" || c.kind === "whatsapp" || c.kind === "email" ? c.value : ""}</span></li>; })}</ul>}
      {maps.map(({ c, src }) => <figure key={c.id}><iframe title={c.label} src={src!} loading="lazy" style={{ border: 0, width: "100%", maxWidth: 640, height: 280 }} /><figcaption>{c.label}{c.kind === "location" ? ` — ${c.value}` : ""}</figcaption></figure>)}
      <h2>{t["contact.form_title"]}</h2>
      <ContactForm t={form} />
    </div>
  );
}
