import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryCards } from "@/components/CategoryCards";
import { HdriExplorer } from "@/components/HdriExplorer";
import { HdriPano } from "@/components/HdriPano";
import { PageHero } from "@/components/PageHero";
import { SectionHeader } from "@/components/ui";
import { categoryCover, HDRI_CATEGORIES, HDRI_CATEGORY_MAP } from "@/lib/hdri/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return HDRI_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = HDRI_CATEGORY_MAP.get(slug);
  if (!cat) return {};
  return {
    title: `${cat.label} — Free CC0 32-Bit HDRIs`,
    description: cat.description,
    alternates: { canonical: `/category/${cat.slug}/` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = HDRI_CATEGORY_MAP.get(slug);
  if (!cat) notFound();
  const cover = categoryCover(cat.slug);

  return (
    <div>
      <PageHero
        crumb={cat.label}
        eyebrow="HDRI Category · CC0 1.0"
        title={cat.label}
        description={`${cat.description} ${cat.count} free 32-bit environments with live preview and .HDR, PNG or cubemap download.`}
        aside={
          <div className="relative h-48 overflow-hidden rounded-2xl border border-line sm:h-64">
            <HdriPano spec={cover} width={640} alt={`${cat.label} HDRI preview: ${cover.name}`} className="absolute inset-0" />
          </div>
        }
      />
      <HdriExplorer initialCategory={cat.slug} title={`${cat.label} (${cat.count})`} headless />

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHeader eyebrow="Categories" title="Browse other lighting categories." />
        <CategoryCards />
      </section>
    </div>
  );
}
