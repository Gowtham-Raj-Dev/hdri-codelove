"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Sliders } from "lucide-react";
import { HDRI_CATALOG, HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import type { HdriSpec } from "@/lib/hdri/types";
import { HdriPano, renderPanoUrl } from "./HdriPano";
import { HdriViewport3D } from "./HdriViewport3D";
import { button, SectionHeader } from "./ui";

/** Backdrops for the cinematic hero: open skies read best edge to edge. */
const STAGE_PRESET_SLUGS = [
  "sunset-dusk-amber-horizon-clean",
  "clear-sky-island-lagoon-bright",
  "sunset-dusk-lavender-twilight-cool",
  "neon-night-vaporwave-grid-crisp",
  "clear-sky-arizona-mesa-crisp",
  "sunset-dusk-velvet-blue-hour-soft",
  "chromatic-aurora-curtain-clean",
  "overcast-mist-misty-highlands-soft",
];

const HERO_PANO_WIDTH = 1024;
const PAN_SECONDS = 180;

/** Rough sRGB of a linear radiance colour, for the placeholder gradient shown before the render is ready. */
function css([r, g, b]: [number, number, number]) {
  const c = (v: number) => Math.round(Math.min(1, Math.pow(Math.max(0, v) / (1 + Math.max(0, v)), 1 / 2.2) * 1.15) * 255);
  return `rgb(${c(r)} ${c(g)} ${c(b)})`;
}

function placeholder(spec: HdriSpec) {
  return `linear-gradient(to bottom, ${css(spec.skyZenith)} 0%, ${css(spec.skyHorizon)} 50%, ${css(spec.groundHorizon)} 50%, ${css(spec.groundNadir)} 100%)`;
}

export function HeroOpticalLab({ totalCount }: { totalCount: number }) {
  const presets = useMemo(() => {
    const matched = STAGE_PRESET_SLUGS.map((s) => HDRI_CATALOG.find((h) => h.slug === s)).filter(Boolean);
    return (matched.length > 0 ? matched : HDRI_CATALOG.slice(0, 8)) as HdriSpec[];
  }, []);

  const [idx, setIdx] = useState(0);
  const current = presets[idx] ?? presets[0];
  const [backdrop, setBackdrop] = useState<{ slug: string; src: string; delay: number } | null>(null);
  const heroRef = useRef<HTMLElement>(null);

  // Render the full panorama after first paint, so the page shows the gradient placeholder instantly.
  useEffect(() => {
    let cancelled = false;
    const t = window.setTimeout(() => {
      const src = renderPanoUrl(current, HERO_PANO_WIDTH);
      // Start the pan with the sun (or the brightest light) at ~70% of the screen width, beside the title.
      const el = heroRef.current;
      let delay = 0;
      if (el) {
        const panoW = 2 * 1.28 * el.clientHeight;
        const focusU = current.hasSun ? current.sunU : (current.lights[0]?.u ?? 0.5);
        let t = ((focusU * panoW - 0.7 * el.clientWidth) / panoW) % 1;
        if (t < 0) t += 1;
        delay = -t * PAN_SECONDS;
      }
      if (!cancelled) setBackdrop({ slug: current.slug, src, delay });
    }, 30);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [current]);

  return (
    <>
      {/* Full-bleed cinematic hero: the selected environment is the whole background */}
      <section
        ref={heroRef}
        aria-label="HDRI Studio"
        className="relative isolate flex h-[88svh] max-h-[980px] min-h-[600px] flex-col overflow-hidden"
      >
        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: placeholder(current) }}>
          {backdrop && (
            <div
              key={backdrop.slug}
              className="hero-pan absolute left-0 top-[-14%] flex h-[128%] w-max saturate-[1.15]"
              style={{ animationDelay: `${backdrop.delay}s, 0s` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={backdrop.src} alt="" className="h-full w-auto max-w-none select-none" draggable={false} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={backdrop.src} alt="" className="h-full w-auto max-w-none select-none" draggable={false} />
            </div>
          )}
          {/* bottom-to-top dark gradient + a soft left vignette behind the title */}
          <div className="absolute inset-0 bg-gradient-to-t from-bg from-[4%] via-bg/45 via-[42%] to-transparent to-[78%]" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-bg/55 via-transparent via-[55%] to-transparent lg:block" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-bg/50 to-transparent" />
        </div>

        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-6 sm:px-6 sm:pb-8">
          <div className="max-w-3xl space-y-5 sm:space-y-6">
            <a
              href="#explorer"
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-black/30 py-1 pl-1 pr-3 text-xs text-white/80 backdrop-blur-md transition-colors hover:text-white"
            >
              <span className="shrink-0 rounded-full bg-emerald-400/20 px-2 py-0.5 font-semibold text-emerald-300">CC0 free</span>
              <span className="truncate">
                {totalCount} HDRIs · {HDRI_CATEGORIES.length} categories · 32-bit .HDR
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </a>

            <h1 className="text-[2.5rem] font-semibold leading-[1.02] tracking-tight text-white [text-shadow:0_2px_30px_rgb(0_0_0/0.35)] sm:text-6xl lg:text-7xl">
              Photorealistic HDRI skies &amp; a live <span className="text-gradient">WebGL light stage.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Preview every sky on chrome, glass or your own .glb, then export .hdr, 4K PNG or cubemaps, free in your browser.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#explorer" className={button.primary}>
                Explore {totalCount} environments <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/studio/"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-black/25 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-black/40"
              >
                <Sliders className="h-4 w-4" /> Build a custom rig
              </Link>
            </div>

            <ul className="grid grid-cols-2 gap-x-5 gap-y-2 text-sm text-white/75 sm:flex sm:flex-wrap">
              {["32-bit .HDR", "Blender · UE5 · Three.js", "Commercial use", "No sign-up"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 shrink-0 text-emerald-400" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Film strip: switch the backdrop */}
          <div className="mt-8 sm:mt-10">
            <div className="mb-2 flex items-baseline justify-between gap-3 text-xs">
              <span className="font-semibold uppercase tracking-[0.14em] text-white/60">Backdrop</span>
              <Link href={`/hdri/${current.slug}/`} className="truncate text-white/80 hover:text-white">
                {current.name} <span className="text-white/50">· {current.categoryLabel}</span> →
              </Link>
            </div>
            <div className="film-strip -mx-4 overflow-hidden border-y border-white/10 bg-black/45 px-4 py-3.5 backdrop-blur-md sm:mx-0 sm:rounded-xl sm:border">
              <div className="no-scrollbar flex snap-x gap-2 overflow-x-auto" role="group" aria-label="Choose the hero backdrop">
                {presets.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setIdx(i)}
                    aria-pressed={i === idx}
                    title={p.name}
                    className={`relative h-14 w-28 shrink-0 snap-start overflow-hidden rounded-md ring-2 transition sm:h-16 sm:flex-1 sm:basis-0 ${
                      i === idx ? "ring-white" : "ring-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <HdriPano spec={p} width={192} className="h-full w-full" />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-1.5 pb-1 pt-3 text-left text-[10px] font-medium text-white">
                      {p.name.split(" · ")[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live light stage: the same environment on real materials */}
      <section id="stage" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-20 sm:px-6 sm:pt-24">
        <SectionHeader
          eyebrow="Live light stage"
          title="See the light on real materials."
          description="Chrome, glass, gold and clay probes lit by the backdrop above. Scrub exposure and sun angle, drop in your own .glb, then download."
          action={
            <Link href="/studio/" className={button.ghost}>
              Open the Light Composer <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        {current && <HdriViewport3D spec={current} cinemaStage />}
        <div className="scroll-thin mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Choose the stage environment">
          {presets.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setIdx(i)}
              aria-pressed={i === idx}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-medium transition ${
                i === idx ? "border-transparent bg-fg text-bg" : "border-line text-muted hover:border-line-strong hover:text-fg"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
