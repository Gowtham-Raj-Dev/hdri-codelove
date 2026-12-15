"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, Sliders } from "lucide-react";
import { HDRI_CATALOG, HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import type { HdriSpec } from "@/lib/hdri/types";
import { HdriPano } from "./HdriPano";
import { HdriViewport3D } from "./HdriViewport3D";
import { button, SectionHeader } from "./ui";

/**
 * Skies for the hero light probe. Each one has a pre-rendered probe image in public/hero-probe/
 * (made by scripts/make-hero-probes.mjs: chrome + glass sphere ray traced against the HDRI).
 */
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

function probeSrc(slug: string) {
  return {
    src: `/hero-probe/${slug}.webp`,
    srcSet: `/hero-probe/${slug}-720.webp 720w, /hero-probe/${slug}.webp 1200w`,
  };
}

export function HeroOpticalLab({ totalCount }: { totalCount: number }) {
  const presets = useMemo(() => {
    const matched = STAGE_PRESET_SLUGS.map((s) => HDRI_CATALOG.find((h) => h.slug === s)).filter(Boolean);
    return (matched.length > 0 ? matched : HDRI_CATALOG.slice(0, 8)) as HdriSpec[];
  }, []);

  const [idx, setIdx] = useState(0);
  const current = presets[idx] ?? presets[0];
  // Probe images are only requested once a sky is picked (or hovered), so the page loads one image up front.
  const [wanted, setWanted] = useState<Set<number>>(() => new Set([0]));
  const want = (i: number) => setWanted((s) => (s.has(i) ? s : new Set(s).add(i)));
  const pick = (i: number) => {
    want(i);
    setIdx(i);
  };

  return (
    <>
      <section aria-label="HDRI Studio" className="relative isolate overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:pt-24">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-14">
            {/* Copy */}
            <div className="max-w-2xl">
              <a
                href="#explorer"
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-line-strong bg-surface py-1 pl-1 pr-3 text-xs text-muted transition-colors hover:text-fg"
              >
                <span className="shrink-0 rounded-full bg-emerald-400/15 px-2 py-0.5 font-semibold text-emerald-300">CC0 free</span>
                <span className="truncate">
                  {totalCount} HDRIs · {HDRI_CATEGORIES.length} categories · 32-bit .HDR
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </a>

              <h1 className="mt-7 text-[2.5rem] font-semibold leading-[1.05] tracking-tight text-fg sm:mt-8 sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
                Photorealistic HDRI skies &amp; a live <span className="text-gradient">WebGL light stage.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Preview every sky on chrome, glass or your own .glb, then export .hdr, 4K PNG or cubemaps, free in your browser.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href="#explorer" className={button.primary}>
                  Explore {totalCount} environments <ArrowRight className="h-4 w-4" />
                </a>
                <Link href="/studio/" className={button.secondary}>
                  <Sliders className="h-4 w-4" /> Build a custom rig
                </Link>
              </div>

              <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-2.5 text-sm text-muted sm:flex sm:flex-wrap">
                {["32-bit .HDR", "Blender · UE5 · Three.js", "Commercial use", "No sign-up"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Light probe: chrome + glass spheres ray traced against the selected sky */}
            <figure className="relative mx-auto w-full max-w-[640px] lg:max-w-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[6%] bottom-[12%] top-[8%] -z-10 rounded-full opacity-90"
                style={{
                  background:
                    "radial-gradient(closest-side, rgb(251 113 133 / 0.16), rgb(251 191 36 / 0.06) 55%, transparent 100%)",
                }}
              />
              <div className="relative aspect-[6/5] w-full">
                {presets.map((p, i) => {
                  if (!wanted.has(i)) return null;
                  const { src, srcSet } = probeSrc(p.slug);
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={p.slug}
                      src={src}
                      srcSet={srcSet}
                      sizes="(min-width: 1280px) 640px, (min-width: 1024px) 52vw, (min-width: 640px) 640px, 100vw"
                      width={1200}
                      height={1000}
                      alt={i === idx ? `Chrome and glass spheres reflecting the ${p.name} HDRI` : ""}
                      aria-hidden={i === idx ? undefined : true}
                      fetchPriority={i === 0 ? "high" : "auto"}
                      decoding="async"
                      draggable={false}
                      className={`absolute inset-0 h-full w-full select-none object-contain transition-opacity duration-500 ${
                        i === idx ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  );
                })}
              </div>
              <figcaption className="mt-2 flex items-center justify-between gap-4 border-t border-line pt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
                <span className="hidden sm:inline">Light probe · chrome + glass · ray traced</span>
                <span className="sm:hidden">Light probe</span>
                <Link href={`/hdri/${current.slug}/`} className="truncate text-muted normal-case tracking-normal hover:text-fg">
                  Lit by {current.name} →
                </Link>
              </figcaption>
            </figure>
          </div>

          {/* Film strip: pick the sky that lights the probe */}
          <div className="mt-12 sm:mt-14">
            <div className="mb-3 flex items-baseline justify-between gap-3 text-xs">
              <span className="font-semibold uppercase tracking-[0.14em] text-accent">Pick a sky</span>
              <span className="truncate text-subtle">{presets.length} of {totalCount} · click to relight the spheres</span>
            </div>
            <div className="film-strip -mx-4 border-y border-line bg-surface/70 px-4 py-4 sm:mx-0 sm:rounded-xl sm:border">
              <div className="no-scrollbar flex snap-x gap-2.5 overflow-x-auto p-0.5" role="group" aria-label="Choose the sky that lights the probe">
                {presets.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => pick(i)}
                    onPointerEnter={() => want(i)}
                    onFocus={() => want(i)}
                    aria-pressed={i === idx}
                    title={p.name}
                    className={`relative h-16 w-32 shrink-0 snap-start overflow-hidden rounded-lg ring-2 ring-offset-2 ring-offset-surface transition sm:h-[4.5rem] sm:flex-1 sm:basis-0 ${
                      i === idx ? "ring-white" : "ring-transparent opacity-55 hover:opacity-100"
                    }`}
                  >
                    <HdriPano spec={p} width={320} className="h-full w-full" />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/85 to-transparent px-2 pb-1 pt-4 text-left text-[11px] font-medium text-white">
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
      <section id="stage" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-12 sm:px-6 sm:pt-16">
        <SectionHeader
          eyebrow="Live light stage"
          title="See the light on real materials."
          description="Chrome, glass, gold and clay probes lit by the sky above, in real-time WebGL. Scrub exposure and sun angle, drop in your own .glb, then download."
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
              onClick={() => pick(i)}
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
