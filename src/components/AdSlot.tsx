"use client";

import { useEffect } from "react";
import { ADSENSE_CLIENT } from "@/lib/adsense";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({
  slot,
  format = "auto",
  className = "",
}: {
  slot: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}) {
  useEffect(() => {
    if (!ADSENSE_CLIENT || !slot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore
    }
  }, [slot]);

  if (!ADSENSE_CLIENT || !slot) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`my-6 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-3 text-center ${className}`}
    >
      <span className="mb-1 block font-mono text-[9.5px] uppercase tracking-widest text-zinc-500">
        Advertisement
      </span>
      <ins
        className="adsbygoogle block"
        style={{ display: "block", minHeight: format === "horizontal" ? 90 : 250 }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
