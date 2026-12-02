"use client";
import { useState } from "react";
import Card from "./Card";
import type { Product } from "@/data/products";
import { useT } from "@/components/UiText";

const roasts = [["light", "home.roast_light"], ["medium", "home.roast_medium"], ["dark", "home.roast_dark"]] as const;
const map = {
  plain: { light: "light-turkish-coffee-plain", medium: "medium-turkish-coffee-plain", dark: "dark-turkish-coffee-plain" },
  spiced: { light: "light-turkish-coffee-cardamom", medium: "medium-turkish-coffee-spiced", dark: "dark-turkish-coffee-spiced" },
};

export default function Finder({ heading, text, products }: { heading: string; text: string; products: Product[] }) {
  const t = useT();
  const byHandle = (h: string) => products.find((x) => x.handle === h)!;
  const [roast, setRoast] = useState<"light" | "medium" | "dark">("medium");
  const [blend, setBlend] = useState<"plain" | "spiced">("plain");
  return (
    <section className="ic-panel ic-panel--finder" id="icafe-coffee-finder">
      <div className="ic-wrap ic-space ic-finder">
        <div className="ic-finder__copy">
          <h2>{heading}</h2>
          <p className="ic-prose">{text}</p>
          <fieldset>
            <legend>{t("finder.roast")}</legend>
            <div className="ic-finder__options">
              {roasts.map(([k, label]) => (
                <button key={k} type="button" aria-pressed={roast === k} onClick={() => setRoast(k)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="ic-roast-photo" src={`/images/shop/icafe-roast-${k}.png`} alt="" width={132} height={132} loading="lazy" />
                  <span>{t(label)}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t("finder.blend")}</legend>
            <div className="ic-finder__options ic-finder__options--type">
              <button type="button" aria-pressed={blend === "plain"} onClick={() => setBlend("plain")}>{t("home.plain")}</button>
              <button type="button" aria-pressed={blend === "spiced"} onClick={() => setBlend("spiced")}>{t("home.spiced")}</button>
            </div>
          </fieldset>
        </div>
        <div className="ic-finder__results" aria-live="polite" aria-atomic="true">
          <Card key={`${roast}-${blend}`} item={byHandle(map[blend][roast])} />
        </div>
      </div>
    </section>
  );
}
