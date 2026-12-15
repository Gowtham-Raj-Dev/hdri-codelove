import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SimplePage({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Back to HDRI Studio
      </Link>
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-accent">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{intro}</p>

      <div className="mt-10 space-y-4">
        {sections.map((s) => (
          <section key={s.heading} className="rounded-2xl border border-line bg-surface/60 p-6">
            <h2 className="text-lg font-semibold">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
