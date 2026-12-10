"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { HDRI_CATALOG, HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import type { HdriCategorySlug } from "@/lib/hdri/types";
import { CustomSelect } from "./CustomSelect";
import { HdriCard, type HdriCardView } from "./HdriCard";

const PAGE_SIZE = 36;

export function HdriExplorer({
  initialCategory = "all",
  title = "Explore 640 Free 32-Bit HDRI Environments",
}: {
  initialCategory?: HdriCategorySlug | "all";
  title?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(initialCategory);
  const [contrast, setContrast] = useState("all");
  const [warmth, setWarmth] = useState("all");
  const [cardView, setCardView] = useState<HdriCardView>("split");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HDRI_CATALOG.filter((item) => {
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

  return (
    <section id="explorer" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800/80 pb-6 md:flex-row md:items-end">
        <div className="min-w-0">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-amber-400">
            HDRI library
          </span>
          <h2 className="mt-2 text-2xl font-bold text-zinc-50 sm:text-[2rem]">
            {title}
          </h2>
        </div>

        {/* Display Mode Toggle: Split / Chrome Ball / Panorama */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-900/80 p-1">
            {(
              [
                ["split", "Map + Chrome"],
                ["sphere", "Probe Ball"],
                ["panorama", "2:1 Equi"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCardView(k)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  cardView === k ? "bg-amber-400 text-zinc-950" : "text-zinc-400 hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs text-zinc-500">
            <span className="text-zinc-200">{visible.length}</span> of {filtered.length}
          </span>
        </div>
      </div>

      {/* Left Darkroom Filter Sidebar + Wide Card Wall */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <aside className="min-w-0 lg:col-span-3">
          <div className="space-y-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-4 lg:sticky lg:top-20">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(PAGE_SIZE);
                }}
                placeholder="Search sky, softbox, neon..."
                className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
              <CustomSelect
                label="Contrast Range"
                value={contrast}
                onChange={(v) => {
                  setContrast(v);
                  setLimit(PAGE_SIZE);
                }}
                options={[
                  { value: "all", label: "All EV Contrasts" },
                  { value: "Soft Diffused", label: "Soft Diffused" },
                  { value: "Balanced Studio", label: "Balanced Studio" },
                  { value: "High Contrast", label: "High Contrast" },
                  { value: "Extreme Sun", label: "Extreme Sun (14+ EV)" },
                ]}
              />

              <CustomSelect
                label="Color Temp"
                value={warmth}
                onChange={(v) => {
                  setWarmth(v);
                  setLimit(PAGE_SIZE);
                }}
                options={[
                  { value: "all", label: "All Kelvin Temps" },
                  { value: "warm", label: "Warm (< 4800K)" },
                  { value: "neutral", label: "Daylight (4800–6200K)" },
                  { value: "cool", label: "Cool / Neon (> 6200K)" },
                ]}
              />
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <SlidersHorizontal className="h-3 w-3 text-amber-400" />
                Categories
              </div>
              <div className="scroll-thin -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
                <button
                  type="button"
                  onClick={() => {
                    setCategory("all");
                    setLimit(PAGE_SIZE);
                  }}
                  className={`flex shrink-0 items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    category === "all"
                      ? "bg-amber-400 text-zinc-950"
                      : "bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  <span>All Environments</span>
                  <span className="ml-2 font-mono text-[10px] opacity-75">640</span>
                </button>

                {HDRI_CATEGORIES.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      setCategory(c.slug);
                      setLimit(PAGE_SIZE);
                    }}
                    className={`flex shrink-0 items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      category === c.slug
                        ? "bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/60"
                        : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    }`}
                  >
                    <span className="truncate">{c.label}</span>
                    <span className="ml-2 font-mono text-[10px] opacity-70">{c.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 p-12 text-center">
              <p className="text-sm font-bold text-zinc-200">No HDRIs matched &ldquo;{query}&rdquo;</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setContrast("all");
                  setWarmth("all");
                }}
                className="mt-3 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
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
                className="rounded-full border border-zinc-700 bg-zinc-900 px-7 py-3 text-sm font-semibold text-zinc-100 transition hover:border-amber-400 hover:text-amber-300"
              >
                Load more HDRIs <span className="ml-1 font-mono text-xs text-zinc-500">+{filtered.length - visible.length}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
