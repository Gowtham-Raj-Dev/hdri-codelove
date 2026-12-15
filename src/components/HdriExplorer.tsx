"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { HDRI_CATEGORIES, HDRI_MIXED } from "@/lib/hdri/catalog";
import type { HdriCategorySlug } from "@/lib/hdri/types";
import { CustomSelect } from "./CustomSelect";
import { HdriCard, type HdriCardView } from "./HdriCard";
import { Eyebrow } from "./ui";

const PAGE_SIZE = 36;

/** Keep "32-Bit" on one line so the heading never breaks as "32-" / "Bit". */
function noBreakBits(text: string) {
  const parts = text.split("32-Bit");
  if (parts.length === 1) return text;
  return parts.flatMap((p, i) => (i === 0 ? [p] : [<span key={i} className="whitespace-nowrap">32-Bit</span>, p]));
}

const VIEWS = [
  ["split", "Environment"],
  ["sphere", "Probe ball"],
  ["panorama", "2:1 map"],
] as const;

export function HdriExplorer({
  initialCategory = "all",
  title = "Explore 640 Free 32-Bit HDRI Environments",
  eyebrow = "HDRI library",
  description = "Golden hours, neon streets, daylight skies, studio softboxes and interiors. Open any one for a live 3D preview and .HDR, PNG or cubemap download.",
  headless = false,
}: {
  initialCategory?: HdriCategorySlug | "all";
  title?: string;
  eyebrow?: string;
  description?: string;
  /** Hide the eyebrow / heading block (pages that already have their own H1 above). */
  headless?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(initialCategory);
  const [contrast, setContrast] = useState("all");
  const [warmth, setWarmth] = useState("all");
  const [cardView, setCardView] = useState<HdriCardView>("split");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HDRI_MIXED.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (contrast !== "all" && item.contrastLabel !== contrast) return false;
      if (warmth === "warm" && item.kelvin >= 4800) return false;
      if (warmth === "neutral" && (item.kelvin < 4800 || item.kelvin > 6200)) return false;
      if (warmth === "cool" && item.kelvin <= 6200) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.tags.some((t) => t.includes(q))
      );
    });
  }, [query, category, contrast, warmth]);

  const visible = filtered.slice(0, limit);
  const activeFilters = (contrast !== "all" ? 1 : 0) + (warmth !== "all" ? 1 : 0);
  const reset = () => {
    setQuery("");
    setCategory("all");
    setContrast("all");
    setWarmth("all");
    setLimit(PAGE_SIZE);
  };

  return (
    <section id="explorer" className={`mx-auto max-w-7xl scroll-mt-20 px-4 sm:px-6 ${headless ? "pt-10" : "pt-20 sm:pt-28"}`}>
      <div className={`flex flex-wrap items-end justify-between gap-6 ${headless ? "mb-4" : "mb-8"}`}>
        {headless ? (
          <h2 className="sr-only">{title}</h2>
        ) : (
          <div className="max-w-3xl space-y-3">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{noBreakBits(title)}</h2>
            {description && <p className="text-base leading-relaxed text-muted">{description}</p>}
          </div>
        )}
        <p className="text-sm text-subtle tabular-nums">
          Showing <span className="text-fg">{visible.length}</span> of {filtered.length}
        </p>
      </div>

      {/* Top filter bar */}
      <div className="rounded-2xl border border-line bg-surface/70 p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex gap-2 lg:flex-1">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(PAGE_SIZE);
                }}
                placeholder="Search sunset, neon..."
                aria-label="Search HDRIs"
                className="h-11 w-full rounded-full border border-line bg-bg/70 pl-10 pr-4 text-sm text-fg placeholder:text-subtle focus:border-accent/60 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              aria-controls="hdri-filters"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-medium text-muted transition hover:text-fg sm:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters{activeFilters > 0 ? ` (${activeFilters})` : ""}
            </button>
          </div>

          <div
            id="hdri-filters"
            className={`${filtersOpen ? "flex" : "hidden"} flex-col gap-3 sm:flex sm:flex-row sm:flex-wrap sm:items-center`}
          >
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <CustomSelect
                className="sm:w-44"
                value={contrast}
                onChange={(v) => {
                  setContrast(v);
                  setLimit(PAGE_SIZE);
                }}
                options={[
                  { value: "all", label: "Any contrast" },
                  { value: "Soft Diffused", label: "Soft Diffused" },
                  { value: "Balanced Studio", label: "Balanced Studio" },
                  { value: "High Contrast", label: "High Contrast" },
                  { value: "Extreme Sun", label: "Extreme Sun (14+ EV)" },
                ]}
              />
              <CustomSelect
                className="sm:w-48"
                value={warmth}
                onChange={(v) => {
                  setWarmth(v);
                  setLimit(PAGE_SIZE);
                }}
                options={[
                  { value: "all", label: "Any colour temp" },
                  { value: "warm", label: "Warm (< 4800K)" },
                  { value: "neutral", label: "Daylight (4800–6200K)" },
                  { value: "cool", label: "Cool / Neon (> 6200K)" },
                ]}
              />
            </div>

            <div className="inline-flex w-full rounded-full border border-line bg-bg/70 p-1 sm:w-auto" role="group" aria-label="Card view">
              {VIEWS.map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCardView(k)}
                  aria-pressed={cardView === k}
                  className={`flex-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:flex-none ${
                    cardView === k ? "bg-fg text-bg" : "text-muted hover:text-fg"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category chips */}
        <div className="scroll-thin -mx-3 mt-3 flex gap-2 overflow-x-auto border-t border-line px-3 pb-1 pt-3 sm:-mx-4 sm:flex-wrap sm:overflow-visible sm:px-4">
          {[{ slug: "all", label: "All environments", count: HDRI_MIXED.length }, ...HDRI_CATEGORIES].map((c) => {
            const on = category === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => {
                  setCategory(c.slug);
                  setLimit(PAGE_SIZE);
                }}
                aria-pressed={on}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition ${
                  on ? "border-transparent bg-fg text-bg" : "border-line text-muted hover:border-line-strong hover:text-fg"
                }`}
              >
                {c.label}
                <span className={`text-xs tabular-nums ${on ? "text-bg/60" : "text-subtle"}`}>{c.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface/40 p-12 text-center">
            <p className="text-sm font-semibold text-fg">
              No HDRIs matched{query ? <> &ldquo;{query}&rdquo;</> : " these filters"}
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 rounded-full bg-fg px-5 py-2 text-sm font-semibold text-bg"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {visible.map((spec) => (
              <HdriCard key={spec.slug} spec={spec} view={cardView} />
            ))}
          </div>
        )}

        {visible.length < filtered.length && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setLimit((n) => n + PAGE_SIZE)}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-2.5 text-sm font-semibold text-fg transition hover:bg-white/[0.06]"
            >
              Load more HDRIs <span className="text-xs font-normal text-subtle tabular-nums">+{filtered.length - visible.length}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
