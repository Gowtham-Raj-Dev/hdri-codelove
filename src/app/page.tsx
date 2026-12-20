import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download, Eye, ShieldCheck, Sun } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { CategoryCards } from "@/components/CategoryCards";
import { HdriExplorer } from "@/components/HdriExplorer";
import { HeroOpticalLab } from "@/components/HeroOpticalLab";
import { SectionHeader, button } from "@/components/ui";
import { ADSENSE_SLOTS } from "@/lib/adsense";
import { HDRI_CATALOG, HDRI_CATEGORIES } from "@/lib/hdri/catalog";

const FEATURES = [
  {
    icon: Sun,
    title: "True 32-bit radiance",
    text: "Every sky and softbox is a real floating-point .HDR, so sun discs and light panels go far past 1.0 and light your scene properly.",
  },
  {
    icon: Eye,
    title: "Live reflection preview",
    text: "See each environment on chrome, glass, clearcoat and copper probes, or upload your own .GLB, before you download anything.",
  },
  {
    icon: Download,
    title: "Every export you need",
    text: "Radiance .HDR, 4K equirectangular PNG and 6-face cubemap ZIPs, generated in your browser for Blender, UE5, Unity and Three.js.",
  },
  {
    icon: ShieldCheck,
    title: "CC0 public domain",
    text: "No attribution, no sign-up and no limits. Use the HDRIs in client work, games, films and commercial products.",
  },
];

// Self canonical for the home page (every other page sets its own).
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  const stats = [
    { value: String(HDRI_CATALOG.length), label: "Free HDRI environments" },
    { value: String(HDRI_CATEGORIES.length), label: "Lighting categories" },
    { value: "32-bit", label: "Radiance .HDR" },
    { value: "4K", label: "PNG & cubemap export" },
    { value: "CC0", label: "Public domain license" },
  ];

  return (
    <>
      {/* Full-bleed cinematic hero, then the live light stage */}
      <HeroOpticalLab totalCount={HDRI_CATALOG.length} />

      {/* Stats */}
      <section>
        <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-5">
            {stats.map((s, i) => (
              <div key={s.label} className={`bg-bg/90 px-5 py-4 sm:py-5 ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}>
                <dt className="text-xs text-subtle">{s.label}</dt>
                <dd className="mt-1 font-heading text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <AdSlot slot={ADSENSE_SLOTS.topBanner} format="horizontal" className="mx-auto max-w-7xl px-4 sm:px-6" />

      {/* Why */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHeader
          eyebrow="Why HDRI Studio"
          title="Light for Blender, games, product shots and the web."
          description="Studio softboxes, natural skies, sunset horizons and neon reflections, all calibrated and ready for physically based renderers."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-line bg-surface/60 p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white/[0.04] text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Category Directory */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHeader
          eyebrow="Lighting rig categories"
          title="Pick the light you need."
          description="Jump straight to calibrated 32-bit studio softboxes, natural skies, sunset horizons or neon reflections."
          action={
            <a href="#explorer" className={button.ghost}>
              All {HDRI_CATALOG.length} HDRIs <ArrowRight className="h-4 w-4" />
            </a>
          }
        />
        <CategoryCards />
      </section>

      <HdriExplorer />

      {/* Sister 3D Ecosystem Cross-Link */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-[radial-gradient(ellipse_at_0%_0%,rgb(251_191_36/0.14),transparent_55%),radial-gradient(ellipse_at_100%_100%,rgb(251_113_133/0.12),transparent_55%)] px-6 py-12 text-center sm:px-12 sm:py-14">
          <div className="relative mx-auto max-w-2xl space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Complete 3D pipeline</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Pair HDRIs with free PBR textures &amp; 3D models.</h2>
            <p className="text-muted">
              Combine these skies with 1,080+ seamless CC0 PBR materials, downloadable .glb 3D assets and 4,100+ UI vector icons.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="https://pbr-textures.codelove.in" target="_blank" rel="noopener noreferrer" className={button.primary}>
                PBR Textures
              </a>
              <a href="https://models.codelove.in" target="_blank" rel="noopener noreferrer" className={button.secondary}>
                3D Models <ArrowRight className="h-4 w-4" />
              </a>
              <a href="https://icons.codelove.in" target="_blank" rel="noopener noreferrer" className={button.secondary}>
                Vector Icons <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <p className="text-sm text-subtle">
              Or design your own lighting in the{" "}
              <Link href="/studio/" className="text-muted underline underline-offset-2 hover:text-fg">
                Light Composer
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
