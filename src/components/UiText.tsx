"use client";
import { createContext, useContext } from "react";

const Ctx = createContext<Record<string, string>>({});
/** Gives client components the site texts (set once in the layout). Use `useT()("key")`. */
export function UiTextProvider({ texts, children }: { texts: Record<string, string>; children: React.ReactNode }) {
  return <Ctx.Provider value={texts}>{children}</Ctx.Provider>;
}
export const useT = () => {
  const t = useContext(Ctx);
  return (key: string, vars?: Record<string, string | number>) => { const x = t[key] ?? key; return vars ? x.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : x; };
};
