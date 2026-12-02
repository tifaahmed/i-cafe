"use client";
import { useCallback, useEffect, useState } from "react";
import { useT } from "@/components/UiText";

export default function ProductGallery({ images, name, banner }: { images: string[]; name: string; banner: { text: string; color: string; bg: string; shadow: string } | null }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); if (e.key === "ArrowLeft") go(1); if (e.key === "ArrowRight") go(-1); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", on);
    return () => { window.removeEventListener("keydown", on); document.body.style.overflow = ""; };
  }, [open, go]);

  return (
    <div className="pp-gallery">
      <button type="button" className="pp-stage" onClick={() => setOpen(true)} aria-label={t("gallery.zoom")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i]} alt={name} />
        {banner?.text && <span className="pp-ribbon" style={{ color: banner.color, background: banner.bg, boxShadow: `0 4px 14px ${banner.shadow}` }}>{banner.text}</span>}
        <span className="pp-zoom" aria-hidden="true">⤢</span>
      </button>
      {n > 1 && (
        <div className="pp-thumbs" role="tablist">
          {images.map((src, k) => (
            <button key={src} type="button" role="tab" aria-selected={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={t("gallery.image_n", { n: k + 1 })}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {open && (
        <div className="pp-lightbox" role="dialog" aria-modal="true" aria-label={name} onClick={() => setOpen(false)}>
          <button type="button" className="pp-lb-close" aria-label={t("gallery.close")} onClick={() => setOpen(false)}>✕</button>
          {n > 1 && <button type="button" className="pp-lb-nav next" aria-label={t("shop.next")} onClick={(e) => { e.stopPropagation(); go(-1); }}>‹</button>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[i]} alt={name} onClick={(e) => e.stopPropagation()} />
          {n > 1 && <button type="button" className="pp-lb-nav prev" aria-label={t("shop.prev")} onClick={(e) => { e.stopPropagation(); go(1); }}>›</button>}
          <span className="pp-lb-count">{i + 1} / {n}</span>
        </div>
      )}
    </div>
  );
}
