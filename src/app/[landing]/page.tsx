import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HdriExplorer } from "@/components/HdriExplorer";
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

  return (
    <div>
      <section className="border-b border-zinc-800 bg-zinc-900/50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 font-mono text-[11px] font-semibold text-amber-300">
            {item.badge}
          </span>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-zinc-50 sm:text-4xl">
            {item.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">{item.description}</p>
        </div>
      </section>

      <HdriExplorer initialCategory={item.categoryFilter ?? "all"} title={item.metaTitle} />

      <section className="mx-auto max-w-4xl px-4 pb-12 sm:px-6">
        <h2 className="text-xl font-extrabold text-zinc-100">Frequently Asked Questions</h2>
        <div className="mt-4 space-y-3">
          {item.faq.map((q) => (
            <div key={q.q} className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <h3 className="text-sm font-bold text-zinc-100">{q.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{q.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
