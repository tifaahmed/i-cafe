"use client";
import { useEffect } from "react";

/** Sends browser errors of the dashboard to /api/client-logs (never blocks, never throws, no secrets are read here). */
export default function ClientLogger() {
  useEffect(() => {
    const send = (message: string, stack?: string) => {
      try { navigator.sendBeacon("/api/client-logs", new Blob([JSON.stringify({ message: message.slice(0, 500), stack: stack?.slice(0, 3000), url: location.pathname })], { type: "application/json" })); } catch { /* the logger must never fail the page */ }
    };
    const onErr = (e: ErrorEvent) => send(e.message, e.error?.stack);
    const onRej = (e: PromiseRejectionEvent) => send("unhandledrejection: " + (e.reason?.message ?? String(e.reason)), e.reason?.stack);
    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRej);
    return () => { window.removeEventListener("error", onErr); window.removeEventListener("unhandledrejection", onRej); };
  }, []);
  return null;
}
