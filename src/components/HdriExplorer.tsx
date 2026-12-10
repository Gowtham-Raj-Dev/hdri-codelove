"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { HDRI_CATALOG, HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import type { HdriCategorySlug } from "@/lib/hdri/types";
import { CustomSelect } from "./CustomSelect";
import { HdriCard } from "./HdriCard";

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
    <section id="explorer" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-400">
            HDRI Environment Vault
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-zinc-50 sm:text-3xl">
            {title}
          </h2>
        </div>
        <p className="font-mono text-xs text-zinc-400">
          Showing {visible.length} of {filtered.length} environments
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3.5 sm:p-4">
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
              placeholder="Search softbox, sunset, neon, warehouse, overcast..."
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-10 pr-4 text-xs font-medium text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-7">
            <CustomSelect
              value={category}
              onChange={(v) => {
                setCategory(v);
                setLimit(PAGE_SIZE);
              }}
              options={[
                { value: "all", label: "All Categories", meta: "640" },
                ...HDRI_CATEGORIES.map((c) => ({ value: c.slug, label: c.label, meta: `${c.count}` })),
              ]}
            />
            <CustomSelect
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
        </div>

        {/* Scrollable category pills */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-zinc-800 pt-3 pb-1">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setLimit(PAGE_SIZE);
            }}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              category === "all" ? "bg-amber-400 text-zinc-950" : "bg-zinc-950 text-zinc-400 hover:text-white"
            }`}
          >
            All (640)
          </button>
          {HDRI_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => {
                setCategory(c.slug);
                setLimit(PAGE_SIZE);
              }}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                category === c.slug
                  ? "border-amber-400 bg-amber-400/15 text-amber-300"
                  : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 p-12 text-center">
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
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((spec) => (
            <HdriCard key={spec.slug} spec={spec} />
          ))}
        </div>
      )}

      {visible.length < filtered.length && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setLimit((n) => n + PAGE_SIZE)}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-6 py-3 text-xs font-bold text-zinc-100 transition hover:border-amber-400 hover:text-amber-300"
          >
            Load More HDRIs ({filtered.length - visible.length} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
