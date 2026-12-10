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
    <section className="relative overflow-hidden border-b border-zinc-800/80 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,_rgba(245,158,11,0.16),_transparent_60%),#09090b]">
      <div aria-hidden="true" className="stage-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
        {/* Centered Cinema Stage Headline Strip */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/[0.08] px-3.5 py-1.5 text-[11px] font-semibold text-amber-300 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>CC0 Public Domain · {totalCount} 32-bit radiance maps</span>
          </div>

          <h1 className="mt-5 text-[2rem] font-bold text-zinc-50 sm:text-5xl lg:text-[3.5rem]">
            Photorealistic{" "}
            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">
              HDRI skies
            </span>{" "}
            &amp; a live WebGL light stage
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Test reflections on calibrated chrome, glass &amp; clearcoat probes, or drop in your own <code className="rounded bg-zinc-800/80 px-1 py-0.5 font-mono text-[0.85em] text-zinc-200">.glb</code> mesh. Scrub sun angle and exposure, then export <code className="rounded bg-zinc-800/80 px-1 py-0.5 font-mono text-[0.85em] text-zinc-200">.hdr</code>, 4K PNG or cubemap ZIPs.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
            <a
              href="#explorer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:-translate-y-0.5 hover:bg-amber-300"
            >
              Explore {totalCount} environments
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/studio/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700/80 bg-zinc-900/80 px-6 py-3 text-sm font-semibold text-zinc-100 transition hover:-translate-y-0.5 hover:border-zinc-500"
            >
              <Sliders className="h-4 w-4 text-sky-400" />
              Build a custom rig
            </Link>
          </div>
        </div>

        {/* Switcher Ribbon Above Full-Width Cinema Stage */}
        <div className="scroll-thin -mx-4 mt-10 flex items-center gap-1.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:justify-center sm:px-0">
          {presets.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setIdx(i)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                i === idx
                  ? "bg-amber-400 text-zinc-950 shadow-lg shadow-amber-500/20"
                  : "border border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-zinc-600 hover:text-white"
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
