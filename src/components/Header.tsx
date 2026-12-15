"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Sliders, X } from "lucide-react";
import { Logo } from "./Logo";
import { SISTER_TOOLS } from "@/lib/site";

const LINKS = [
  { href: "/#explorer", label: "HDRI Skies", match: (p: string) => p === "/" || p.startsWith("/hdri") },
  { href: "/#categories", label: "Categories", match: (p: string) => p.startsWith("/category") },
  { href: "/blender-hdri-skies/", label: "Blender & Three.js", match: (p: string) => p.startsWith("/blender-hdri-skies") },
  { href: "/developers/", label: "Developers", match: (p: string) => p.startsWith("/developers") },
];

export function Header() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="HDRI Studio home" className="shrink-0 rounded-md">
          <Logo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 text-sm lg:flex">
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                item.match(pathname) ? "bg-white/[0.07] text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/studio/"
            className="ml-3 inline-flex items-center gap-1.5 rounded-full bg-fg px-4 py-1.5 font-semibold text-bg transition hover:bg-white"
          >
            <Sliders className="h-3.5 w-3.5" /> Light Composer
          </Link>
        </nav>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-lg border border-line text-muted lg:hidden"
        >
          {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile navigation"
          className="absolute inset-x-0 top-16 border-b border-line bg-surface px-4 pb-4 pt-3 shadow-2xl shadow-black/60 lg:hidden"
        >
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block rounded-lg px-3 py-3 text-sm ${item.match(pathname) ? "bg-white/[0.06] text-fg" : "text-muted"}`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/studio/"
            onClick={() => setOpen(false)}
            className="mt-2 flex items-center justify-center gap-1.5 rounded-full bg-fg px-4 py-3 text-sm font-semibold text-bg"
          >
            <Sliders className="h-4 w-4" /> Open Light Composer
          </Link>
          <p className="mt-4 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">Sister tools</p>
          <div className="mt-1 grid grid-cols-1 gap-1 min-[420px]:grid-cols-3">
            {SISTER_TOOLS.map((tool) => (
              <a
                key={tool.href}
                href={tool.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg px-3 py-3 text-sm text-muted hover:text-fg"
              >
                {tool.name}
                <ArrowUpRight className="h-3.5 w-3.5 text-subtle" />
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
