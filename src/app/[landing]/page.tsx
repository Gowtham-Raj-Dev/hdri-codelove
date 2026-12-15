import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { HdriExplorer } from "@/components/HdriExplorer";
import { HdriPano } from "@/components/HdriPano";
import { PageHero } from "@/components/PageHero";
import { SectionHeader } from "@/components/ui";
import { categoryCover } from "@/lib/hdri/catalog";
import { LANDING_MAP, LANDINGS } from "@/lib/landings";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANDINGS.map((l) => ({ landing: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ landing: string }> }): Promise<Metadata> {
  const { landing } = await params;
  const item = LANDING_MAP.get(landing);
  if (!item) return {};
  return {
    title: item.metaTitle,
    description: item.description,
    alternates: { canonical: `/${item.slug}/` },
  };
}

export default async function LandingPage({ params }: { params: Promise<{ landing: string }> }) {
  const { landing } = await params;
  const item = LANDING_MAP.get(landing);
  if (!item) notFound();
  const cover = item.categoryFilter ? categoryCover(item.categoryFilter) : null;

  return (
    <div>
      <PageHero
        badge={item.badge}
        title={item.title}
        description={item.description}
        aside={
          cover ? (
            <div className="relative h-48 overflow-hidden rounded-2xl border border-line sm:h-64">
              <HdriPano spec={cover} width={640} alt={`${cover.name} HDRI preview`} className="absolute inset-0" />
            </div>
          ) : undefined
        }
      />

      <HdriExplorer initialCategory={item.categoryFilter ?? "all"} title={item.metaTitle} headless />

      <section className="mx-auto max-w-4xl px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHeader eyebrow="FAQ" title="Frequently Asked Questions" />
        <div className="divide-y divide-line rounded-2xl border border-line bg-surface/50">
          {item.faq.map((q) => (
            <details key={q.q} className="group px-6 py-5" open>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                <h3 className="font-sans text-base font-semibold tracking-normal">{q.q}</h3>
                <Plus className="h-4 w-4 shrink-0 text-subtle transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{q.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
