// Every button, label and message of the public site. Defaults live in src/lib/ui/*.ts; the dashboard («نصوص الواجهة») overrides
// any of them in the `ui_texts` table. Nothing is ever deleted: an empty override falls back to the default.
import { cache } from "react";
import { db } from "./db";
import { contactTexts } from "./ui/contact";
import { all as more } from "./ui/index";

export const UI_DEFAULTS: Record<string, string> = { ...contactTexts, ...more };

export const getUiTexts = cache((): Record<string, string> => {
  const out = { ...UI_DEFAULTS };
  try {
    for (const r of db().prepare("SELECT key, value FROM ui_texts").all() as { key: string; value: string }[]) if (r.value.trim() && r.key in out) out[r.key] = r.value;
  } catch { /* table missing during the very first start: defaults */ }
  return out;
});
/** "{n} منتج" + {n: 3} -> "3 منتج". Unknown placeholders stay visible so a typo in the dashboard is noticed. */
export const fill = (text: string, vars?: Record<string, string | number>) => (vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : text);
export const uiText = (key: string, vars?: Record<string, string | number>) => fill(getUiTexts()[key] ?? key, vars);
