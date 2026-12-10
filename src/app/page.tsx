import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { HdriExplorer } from "@/components/HdriExplorer";
import { HeroOpticalLab } from "@/components/HeroOpticalLab";
import { ADSENSE_SLOTS } from "@/lib/adsense";
import { HDRI_CATALOG, HDRI_CATEGORIES } from "@/lib/hdri/catalog";

export default function HomePage() {
  return (
    <>
      <HeroOpticalLab totalCount={HDRI_CATALOG.length} />

      <AdSlot slot={ADSENSE_SLOTS.topBanner} format="horizontal" className="mx-auto max-w-7xl px-4 sm:px-6" />

      <HdriExplorer />

      {/* Category Directory */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-zinc-50 sm:text-2xl">Lighting rig categories</h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            Jump directly to calibrated 32-bit studio softboxes, natural skies, sunset horizons, or neon reflections.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
            {HDRI_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}/`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3.5 transition hover:-translate-y-0.5 hover:border-amber-400/50 hover:bg-zinc-900"
              >
                <span className="text-sm font-semibold text-zinc-100 group-hover:text-amber-300">{cat.label}</span>
                <span className="shrink-0 rounded-full bg-zinc-800/80 px-2 py-0.5 font-mono text-[11px] text-zinc-400">
                  {cat.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sister 3D Ecosystem Cross-Link */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-amber-400/20 bg-[radial-gradient(ellipse_at_top_right,_rgba(245,158,11,0.14),_transparent_60%),#111113] p-6 sm:p-8 md:flex-row md:items-center">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-400">
              Complete 3D Pipeline
            </span>
            <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">Pair HDRIs with free PBR textures &amp; 3D models</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
              Combine these skies with 1,080+ seamless CC0 PBR materials, downloadable .glb 3D assets and 4,100+ UI vector icons.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a href="https://pbr-textures.codelove.in" target="_blank" rel="noopener noreferrer" className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-zinc-950 hover:bg-amber-300">
              PBR Textures
            </a>
            <a href="https://models.codelove.in" target="_blank" rel="noopener noreferrer" className="rounded-full border border-zinc-700 bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-amber-400/50">
              3D Models
            </a>
            <a href="https://icons.codelove.in" target="_blank" rel="noopener noreferrer" className="rounded-full border border-zinc-700 bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-sky-400/50">
              Vector Icons
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
