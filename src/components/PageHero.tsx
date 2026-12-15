import Link from "next/link";
import type { ReactNode } from "react";

/** Top block for category, landing and tool pages: breadcrumb, eyebrow or badge, H1, intro, optional visual. */
export function PageHero({
  crumb,
  eyebrow,
  badge,
  title,
  description,
  aside,
}: {
  crumb?: string;
  eyebrow?: string;
  badge?: string;
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="grid-fade pointer-events-none absolute inset-0 -z-10" />
      <div className={`mx-auto grid max-w-7xl gap-8 px-4 pt-8 sm:px-6 sm:pt-12 ${aside ? "lg:grid-cols-[1.1fr_1fr] lg:items-center" : ""}`}>
        <div className="min-w-0 space-y-4">
          {crumb && (
            <nav aria-label="Breadcrumb" className="text-sm text-subtle">
              <Link href="/" className="hover:text-fg">
                HDRI Skies
              </Link>{" "}
              <span aria-hidden="true">/</span> <span className="text-muted">{crumb}</span>
            </nav>
          )}
          {badge && (
            <span className="glass inline-flex max-w-full items-center rounded-full px-3 py-1 text-xs font-medium text-muted">
              {badge}
            </span>
          )}
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">{eyebrow}</p>}
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl">{title}</h1>
          {description && <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{description}</p>}
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </div>
    </section>
  );
}
