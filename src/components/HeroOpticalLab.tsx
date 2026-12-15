"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, Sliders } from "lucide-react";
import { HDRI_CATALOG, HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import { HdriPano } from "./HdriPano";
import { HdriViewport3D } from "./HdriViewport3D";
import { button } from "./ui";

const STAGE_PRESET_SLUGS = [
  "sunset-dusk-amber-horizon-clean",
  "neon-night-cyberpunk-rain-crisp",
  "clear-sky-island-lagoon-bright",
  "studio-softbox-dual-strip-rim-warm",
  "architectural-glass-conservatory-clean",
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
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-8 sm:px-6 sm:pt-12 lg:grid-cols-[1fr_1.05fr] lg:gap-12 lg:pt-14">
      <div className="relative z-10 min-w-0 space-y-6 sm:space-y-7">
        <a
          href="#explorer"
          className="glass inline-flex max-w-full items-center gap-2 rounded-full py-1 pl-1 pr-3 text-xs text-muted transition-colors hover:text-fg"
        >
          <span className="shrink-0 rounded-full bg-emerald-400/15 px-2 py-0.5 font-semibold text-emerald-300">CC0 free</span>
          <span className="truncate">
            {totalCount} HDRIs · {HDRI_CATEGORIES.length} categories · 32-bit .HDR
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </a>

        <h1 className="text-[2.6rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-[4.1rem]">
          Photorealistic HDRI skies &amp; a live <span className="text-gradient">WebGL light stage.</span>
        </h1>

        <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          Test reflections on chrome, glass and clearcoat probes, or drop in your own .glb mesh. Scrub the sun angle and
          exposure, then export .hdr, 4K PNG or cubemap ZIPs, all free and right in your browser.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href="#explorer" className={button.primary}>
            Explore {totalCount} environments <ArrowRight className="h-4 w-4" />
          </a>
          <Link href="/studio/" className={button.secondary}>
            <Sliders className="h-4 w-4" /> Build a custom rig
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-x-5 gap-y-2 text-sm text-muted sm:flex sm:flex-wrap">
          {["32-bit .HDR", "Blender · UE5 · Three.js", "Commercial use", "No sign-up"].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <Check className="h-4 w-4 shrink-0 text-emerald-400" /> {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0">
        {current && <HdriViewport3D spec={current} cinemaStage />}

        {/* Environment picker: real previews of each stage preset */}
        <div className="mt-3 flex items-center gap-3">
          <div className="scroll-thin flex flex-1 gap-2 overflow-x-auto pb-1" role="group" aria-label="Choose a stage environment">
            {presets.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => setIdx(i)}
                aria-pressed={i === idx}
                title={p.name}
                className={`relative h-11 w-[4.5rem] shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-12 sm:w-20 ${
                  i === idx ? "border-fg" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <HdriPano spec={p} width={160} className="h-full w-full" />
                <span className="sr-only">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-sm text-muted">
          <Link href={`/hdri/${current.slug}/`} className="font-medium text-fg hover:underline">
            {current.name}
          </Link>{" "}
          <span className="text-subtle">· {current.categoryLabel}</span>
        </p>
      </div>
    </div>
  );
}
