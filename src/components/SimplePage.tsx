import Link from "next/link";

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
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/" className="font-mono text-xs font-semibold text-amber-400 hover:underline">
        &lt;- Back to HDRI Studio
      </Link>
      <p className="mt-5 font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-500">{eyebrow}</p>
      <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-zinc-50 sm:text-4xl">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">{intro}</p>

      <div className="mt-8 space-y-6">
        {sections.map((s) => (
          <section key={s.heading} className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="text-base font-bold text-zinc-100">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
