"use client";

import { useEffect, useRef, useState } from "react";
import { renderEquirectangularFloat, renderToneMappedCanvas } from "@/lib/hdri/generator";
import type { HdriSpec } from "@/lib/hdri/types";

const PANO_CACHE = new Map<string, string>();

/** Renders (once, cached) a tone-mapped 2:1 JPEG data URL of an environment. Browser only. */
export function renderPanoUrl(spec: HdriSpec, width: number): string {
  const key = `${spec.slug}@${width}`;
  let url = PANO_CACHE.get(key);
  if (!url) {
    const h = Math.round(width / 2);
    const floats = renderEquirectangularFloat(spec, width, h);
    url = renderToneMappedCanvas(floats, width, h, 0).toDataURL("image/jpeg", 0.9);
    PANO_CACHE.set(key, url);
  }
  return url;
}

/**
 * Tone-mapped 2:1 environment preview, rendered in the browser once the element scrolls near the viewport.
 * Used by the category cards and the hero environment picker.
 */
export function HdriPano({
  spec,
  width = 256,
  alt = "",
  className = "",
  imgClassName = "h-full w-full object-cover",
}: {
  spec: HdriSpec;
  width?: number;
  alt?: string;
  className?: string;
  imgClassName?: string;
}) {
  const key = `${spec.slug}@${width}`;
  const ref = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string | null>(() => PANO_CACHE.get(key) ?? null);

  useEffect(() => {
    if (src) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(() => setSrc(renderPanoUrl(spec, width)));
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [key, spec, width, src]);

  return (
    <div ref={ref} className={`overflow-hidden bg-elevated ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className={imgClassName} />
      ) : (
        <div className="h-full w-full animate-pulse bg-elevated" />
      )}
    </div>
  );
}
