"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { renderEquirectangularFloat, renderToneMappedCanvas } from "@/lib/hdri/generator";
import type { HdriSpec } from "@/lib/hdri/types";

const THUMB_CACHE = new Map<string, string>();

export function HdriCard({ spec }: { spec: HdriSpec }) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [src, setSrc] = useState<string | null>(() => THUMB_CACHE.get(spec.slug) ?? null);

  useEffect(() => {
    if (src) return;
    const el = cardRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(() => {
          const cached = THUMB_CACHE.get(spec.slug);
          if (cached) {
            setSrc(cached);
            return;
          }
          const floats = renderEquirectangularFloat(spec, 96, 48);
          const canvas = renderToneMappedCanvas(floats, 96, 48, 0);
          const url = canvas.toDataURL("image/jpeg", 0.88);
          THUMB_CACHE.set(spec.slug, url);
          setSrc(url);
        });
      },
      { rootMargin: "140px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [spec, src]);

  return (
    <Link
      ref={cardRef}
      href={`/hdri/${spec.slug}/`}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/75 transition hover:border-amber-400/60 hover:bg-zinc-900"
    >
      <div className="relative h-28 w-full overflow-hidden bg-zinc-950 sm:h-36">
        {src ? (
          <img
            src={src}
            alt={`${spec.name} equirectangular preview`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full animate-pulse bg-zinc-900" />
        )}

        <div className="absolute left-2 top-2 flex gap-1">
          <span className="rounded-md border border-zinc-700/70 bg-zinc-950/85 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-amber-400">
            {spec.evRange} EV
          </span>
          <span className="rounded-md border border-zinc-700/70 bg-zinc-950/85 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-sky-400">
            {spec.kelvin}K
          </span>
        </div>

        {/* Mini light probe sphere emblem */}
        <span
          aria-hidden="true"
          className="absolute bottom-2 right-2 h-7 w-7 rounded-full border border-white/40 shadow-md"
          style={
            src
              ? {
                  backgroundImage: `url(${src})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  boxShadow: "inset -3px -4px 8px rgba(0,0,0,0.65), inset 2px 2px 6px rgba(255,255,255,0.45)",
                }
              : undefined
          }
        />
      </div>

      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-xs font-bold text-zinc-100 group-hover:text-amber-300 sm:text-sm">
            {spec.name}
          </h3>
          <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500 group-hover:text-amber-400" />
        </div>
        <p className="mt-1 truncate font-mono text-[10px] text-zinc-500">
          {spec.categoryLabel} · {spec.contrastLabel}
        </p>
      </div>
    </Link>
  );
}
