"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  renderChromeSphereCanvas,
  renderEquirectangularFloat,
  renderToneMappedCanvas,
} from "@/lib/hdri/generator";
import type { HdriSpec } from "@/lib/hdri/types";

export type HdriCardView = "split" | "sphere" | "panorama";

const CARD_CACHE = new Map<string, { pano: string; sphere: string }>();

export function HdriCard({
  spec,
  view = "split",
}: {
  spec: HdriSpec;
  view?: HdriCardView;
}) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [media, setMedia] = useState<{ pano: string; sphere: string } | null>(
    () => CARD_CACHE.get(spec.slug) ?? null
  );

  useEffect(() => {
    if (media) return;
    const el = cardRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(() => {
          const cached = CARD_CACHE.get(spec.slug);
          if (cached) {
            setMedia(cached);
            return;
          }
          const eqW = 128;
          const eqH = 64;
          const floats = renderEquirectangularFloat(spec, eqW, eqH);
          const panoCanvas = renderToneMappedCanvas(floats, eqW, eqH, 0);
          const sphereCanvas = renderChromeSphereCanvas(floats, eqW, eqH, 92, 0);
          const entry = {
            pano: panoCanvas.toDataURL("image/jpeg", 0.9),
            sphere: sphereCanvas.toDataURL("image/png"),
          };
          CARD_CACHE.set(spec.slug, entry);
          setMedia(entry);
        });
      },
      { rootMargin: "160px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [spec, media]);

  return (
    <Link
      ref={cardRef}
      href={`/hdri/${spec.slug}/`}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/75 transition hover:border-amber-400/70 hover:bg-zinc-900"
    >
      <div className="relative h-32 w-full overflow-hidden bg-zinc-950 sm:h-40">
        {!media ? (
          <div className="h-full w-full animate-pulse bg-zinc-900" />
        ) : view === "sphere" ? (
          <div className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.06),_#09090b_70%)] p-2">
            <img
              src={media.sphere}
              alt={`${spec.name} chrome light probe`}
              className="h-24 w-24 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)] transition duration-500 group-hover:scale-110 sm:h-28 sm:w-28"
            />
          </div>
        ) : view === "panorama" ? (
          <img
            src={media.pano}
            alt={`${spec.name} equirectangular panorama`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <>
            <img
              src={media.pano}
              alt={`${spec.name} equirectangular preview`}
              className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-black/55" />
            <img
              src={media.sphere}
              alt=""
              aria-hidden="true"
              className="absolute bottom-2.5 right-2.5 h-12 w-12 drop-shadow-[0_6px_12px_rgba(0,0,0,0.9)] transition duration-300 group-hover:scale-110 sm:h-14 sm:w-14"
            />
          </>
        )}

        <div className="absolute left-2 top-2 flex gap-1">
          <span className="rounded-md border border-zinc-700/80 bg-zinc-950/90 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-amber-400">
            {spec.evRange} EV
          </span>
          <span className="rounded-md border border-zinc-700/80 bg-zinc-950/90 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-sky-400">
            {spec.kelvin}K
          </span>
        </div>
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
