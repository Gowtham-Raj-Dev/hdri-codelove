"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Sliders, Sparkles } from "lucide-react";
import { HDRI_CATALOG } from "@/lib/hdri/catalog";
import { HdriViewport3D } from "./HdriViewport3D";

const STAGE_PRESET_SLUGS = [
  "sunset-dusk-amber-horizon-clean",
  "studio-softbox-octabox-key-clean",
  "neon-night-cyberpunk-rain-crisp",
  "clear-sky-mediterranean-noon-bright",
  "architectural-north-loft-window-clean",
  "chromatic-prism-sweep-clean",
];

export function HeroOpticalLab({ totalCount }: { totalCount: number }) {
  const presets = useMemo(() => {
    const matched = STAGE_PRESET_SLUGS.map((s) => HDRI_CATALOG.find((h) => h.slug === s)).filter(Boolean);
    return (matched.length > 0 ? matched : HDRI_CATALOG.slice(0, 6)) as typeof HDRI_CATALOG;
  }, []);

  const [idx, setIdx] = useState(0);
  const current = presets[idx] ?? presets[0];

  return (
    <section className="relative border-b border-zinc-800 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.12),_transparent_55%),#09090b]">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
        {/* Centered Cinema Stage Headline Strip */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>CC0 1.0 Public Domain · {totalCount} 32-Bit Radiance Environments</span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-50 sm:text-5xl">
            Photorealistic <span className="text-amber-400">HDRI Skies</span> &amp; Live WebGL Light Stage
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Test reflections on calibrated Chrome, Glass &amp; Clearcoat probes or upload your own `.GLB` mesh, scrub sun azimuth &amp; exposure, and export `.HDR`, 4K PNG, or 6-face Cubemap ZIPs.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="#explorer"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 sm:text-sm"
            >
              Explore {totalCount} Environments
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/studio/"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-100 transition hover:border-sky-400 sm:text-sm"
            >
              <Sliders className="h-4 w-4 text-sky-400" />
              Build Custom Rig
            </Link>
          </div>
        </div>

        {/* Switcher Ribbon Above Full-Width Cinema Stage */}
        <div className="mt-7 flex items-center gap-1.5 overflow-x-auto pb-2 sm:justify-center">
          {presets.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setIdx(i)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                i === idx
                  ? "bg-amber-400 text-zinc-950 shadow-lg shadow-amber-500/20"
                  : "border border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:border-zinc-700 hover:text-white"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Full-Width Cinema Stage Viewport */}
        {current && <HdriViewport3D spec={current} cinemaStage />}
      </div>
    </section>
  );
}
