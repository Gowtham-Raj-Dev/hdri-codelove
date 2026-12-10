"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Sliders, Sparkles } from "lucide-react";
import { HDRI_CATALOG } from "@/lib/hdri/catalog";
import { HdriViewport3D } from "./HdriViewport3D";

const HERO_PRESET_SLUGS = [
  "sunset-dusk-amber-horizon-clean",
  "studio-softbox-octabox-key-clean",
  "neon-night-cyberpunk-rain-crisp",
  "clear-sky-mediterranean-noon-bright",
  "chromatic-prism-sweep-clean",
];

export function HeroOpticalLab({ totalCount }: { totalCount: number }) {
  const presets = useMemo(() => {
    const matched = HERO_PRESET_SLUGS.map((s) => HDRI_CATALOG.find((h) => h.slug === s)).filter(Boolean);
    return (matched.length > 0 ? matched : HDRI_CATALOG.slice(0, 5)) as typeof HDRI_CATALOG;
  }, []);

  const [idx, setIdx] = useState(0);
  const current = presets[idx] ?? presets[0];

  return (
    <section className="relative overflow-hidden border-b border-zinc-800 bg-[radial-gradient(ellipse_at_top_right,_rgba(245,158,11,0.14),_transparent_52%),radial-gradient(ellipse_at_bottom_left,_rgba(56,189,248,0.12),_transparent_48%),#09090b]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>CC0 1.0 · {totalCount} Procedural 32-Bit HDRIs</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-50 sm:text-5xl sm:leading-[1.06]">
            32-Bit HDRI Skies &amp; <span className="text-amber-400">Studio Lighting</span> in Browser
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Inspect physically plausible equirectangular HDRIs on live WebGL chrome, glass, and clearcoat probes — or upload your own <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">.GLB</code> model — and export true Radiance <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-amber-300">.HDR</code>, 4K PNG, and 6-face Cubemaps.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <a
              href="#explorer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-300"
            >
              Browse {totalCount} HDRIs
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/studio/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:border-sky-400"
            >
              <Sliders className="h-4 w-4 text-sky-400" />
              Build Custom Softbox Rig
            </Link>
          </div>

          <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-zinc-800 pt-6">
            <div>
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Dynamic Range</dt>
              <dd className="mt-0.5 text-lg font-extrabold text-zinc-100">Up to 16 EV</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Formats</dt>
              <dd className="mt-0.5 text-lg font-extrabold text-zinc-100">.HDR / ZIP</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Compatibility</dt>
              <dd className="mt-0.5 text-lg font-extrabold text-zinc-100">Blender · UE5</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {presets.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => setIdx(i)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  i === idx
                    ? "bg-amber-400 text-zinc-950"
                    : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          {current && <HdriViewport3D spec={current} compact />}
        </div>
      </div>
    </section>
  );
}
