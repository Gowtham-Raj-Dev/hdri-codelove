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
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
          <h2 className="text-xl font-extrabold text-zinc-50">Lighting Rig Categories</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Jump directly to calibrated 32-bit studio softboxes, natural skies, sunset horizons, or neon reflections.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {HDRI_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}/`}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 transition hover:border-amber-400/60"
              >
                <span className="text-xs font-bold text-zinc-100">{cat.label}</span>
                <span className="mt-1 font-mono text-[11px] font-semibold text-amber-400">
                  {cat.count} HDRIs
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sister 3D Ecosystem Cross-Link */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-400/30 bg-zinc-900 p-6 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-400">
              Complete 3D Pipeline
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-white">Pair HDRIs with Free PBR Textures &amp; 3D Models</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Combine these lighting skies with 1,080+ seamless CC0 PBR materials, downloadable `.GLB` 3D assets, and 3,200+ UI vector icons.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="https://pbr-textures.codelove.in" target="_blank" rel="noopener noreferrer" className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-300">
              PBR Textures
            </a>
            <a href="https://models.codelove.in" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-amber-400/50">
              3D Models
            </a>
            <a href="https://icons.codelove.in" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-sky-400/50">
              Vector Icons
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
