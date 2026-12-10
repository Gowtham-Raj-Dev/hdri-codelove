import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HdriExplorer } from "@/components/HdriExplorer";
import { HDRI_CATEGORIES, HDRI_CATEGORY_MAP } from "@/lib/hdri/catalog";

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

  return (
    <div>
      <section className="border-b border-zinc-800 bg-zinc-900/50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-400">
            HDRI Category · CC0 1.0
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-zinc-50">{cat.label}</h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">{cat.description}</p>
        </div>
      </section>
      <HdriExplorer initialCategory={cat.slug} title={`${cat.label} (${cat.count})`} />
    </div>
  );
}
