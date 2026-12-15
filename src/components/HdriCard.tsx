"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  renderChromeSphereCanvas,
  renderEquirectangularFloat,
  renderToneMappedCanvas,
} from "@/lib/hdri/generator";
import type { HdriSpec } from "@/lib/hdri/types";

export type HdriCardView = "split" | "sphere" | "panorama";

const CARD_CACHE = new Map<string, { pano: string; sphere: string }>();

/** Library card: the environment itself fills the card; the chrome probe ball is a small secondary inset. */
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
          const eqW = 224;
          const eqH = 112;
          const floats = renderEquirectangularFloat(spec, eqW, eqH);
          const panoCanvas = renderToneMappedCanvas(floats, eqW, eqH, 0);
          const sphereCanvas = renderChromeSphereCanvas(floats, eqW, eqH, 96, 0);
          const entry = {
            pano: panoCanvas.toDataURL("image/jpeg", 0.88),
            sphere: sphereCanvas.toDataURL("image/png"),
          };
          CARD_CACHE.set(spec.slug, entry);
          setMedia(entry);
        });
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [spec, media]);

  return (
    <Link
      ref={cardRef}
      href={`/hdri/${spec.slug}/`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition hover:border-line-strong"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-elevated">
        {!media ? (
          <div className="h-full w-full animate-pulse bg-elevated" />
        ) : view === "sphere" ? (
          <div className="relative grid h-full w-full place-items-center">
            {/* blurred environment behind the probe keeps the card colourful */}
            <img src={media.pano} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-md" />
            <img
              src={media.sphere}
              alt={`${spec.name} chrome light probe`}
              className="relative h-[72%] w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.6)] transition duration-500 group-hover:scale-105"
            />
          </div>
        ) : view === "panorama" ? (
          <img
            src={media.pano}
            alt={`${spec.name} equirectangular panorama`}
            className="h-full w-full object-contain"
          />
        ) : (
          <>
            <img
              src={media.pano}
              alt={`${spec.name} HDRI environment preview`}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
            <img
              src={media.sphere}
              alt=""
              aria-hidden="true"
              className="absolute bottom-2 right-2 h-10 w-10 rounded-full ring-1 ring-white/20 drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] sm:h-11 sm:w-11"
            />
          </>
        )}

        <div className="absolute left-2 top-2 flex gap-1">
          <span className="rounded-md bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-sm">
            {spec.evRange} EV
          </span>
          <span className="hidden rounded-md bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/80 backdrop-blur-sm min-[420px]:inline">
            {spec.kelvin}K
          </span>
        </div>
      </div>

      <div className="px-3 pb-3 pt-2.5 sm:px-3.5">
        <h3 className="truncate font-sans text-[13px] font-semibold tracking-normal text-fg sm:text-sm">{spec.name}</h3>
        <p className="mt-0.5 truncate text-xs text-subtle">
          {spec.categoryLabel} · {spec.contrastLabel}
        </p>
      </div>
    </Link>
  );
}
