import Link from "next/link";
import { categoryCover, HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import { HdriPano } from "./HdriPano";

/** Big visual category tiles: each one shows a real rendered environment from that category. */
export function CategoryCards({ exclude }: { exclude?: string }) {
  const cats = HDRI_CATEGORIES.filter((c) => c.slug !== exclude);
  const spanFirst = cats.length === 8;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {cats.map((c, i) => {
        const big = spanFirst && i === 0;
        return (
          <Link
            key={c.slug}
            href={`/category/${c.slug}/`}
            className={`group relative overflow-hidden rounded-2xl border border-line bg-surface transition hover:border-line-strong ${big ? "lg:col-span-2" : ""}`}
          >
            <div className="relative h-32 overflow-hidden sm:h-52">
              <HdriPano
                spec={categoryCover(c.slug)}
                width={big ? 640 : 384}
                className="absolute inset-0"
                imgClassName="h-[150%] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-surface to-transparent" />
            </div>
            <div className="flex items-end justify-between gap-3 px-3.5 pb-4 pt-1 sm:px-5 sm:pb-5">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold leading-snug sm:truncate sm:text-base">{c.label}</h3>
                <p className="mt-0.5 hidden text-xs leading-relaxed text-muted sm:block">{c.description}</p>
              </div>
              <span className="shrink-0 text-xs text-subtle tabular-nums transition-colors group-hover:text-fg">{c.count} →</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
