import Link from "next/link";
import { Logo } from "./Logo";
import { NETWORK_LINKS, SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-800 bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-zinc-400">
              {SITE.tagline}. Synthesize 32-bit Radiance `.HDR` environments, inspect real-time PMREM reflections on chrome/glass light probes or custom `.GLB` assets, and export 4K PNGs or 6-face cubemaps cleanly in your browser.
            </p>
            <p className="mt-4 font-mono text-[11px] text-zinc-500">
              CC0 1.0 Public Domain · Zero attribution · Blender / UE5 / Three.js
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                Environments
              </h3>
              <ul className="mt-3 space-y-2 text-xs font-medium text-zinc-300">
                <li><Link href="/category/studio-softbox/" className="hover:text-amber-400">Studio Softboxes</Link></li>
                <li><Link href="/category/clear-sky/" className="hover:text-amber-400">Clear Daylight Skies</Link></li>
                <li><Link href="/category/sunset-dusk/" className="hover:text-amber-400">Golden Hour &amp; Dusk</Link></li>
                <li><Link href="/category/neon-night/" className="hover:text-amber-400">Neon &amp; Cyber Night</Link></li>
                <li><Link href="/studio/" className="hover:text-amber-400">Custom Light Composer</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                Legal &amp; Docs
              </h3>
              <ul className="mt-3 space-y-2 text-xs font-medium text-zinc-300">
                <li><Link href="/developers/" className="hover:text-amber-400">Three.js &amp; Blender Docs</Link></li>
                <li><Link href="/license/" className="hover:text-amber-400">CC0 1.0 License</Link></li>
                <li><Link href="/privacy/" className="hover:text-amber-400">Privacy Policy</Link></li>
                <li><Link href="/terms/" className="hover:text-amber-400">Terms of Use</Link></li>
                <li><Link href="/contact/" className="hover:text-amber-400">Contact</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                CodeLove Network
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {NETWORK_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={item.title}
                    className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-400 transition hover:border-amber-400/50 hover:text-amber-300"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-zinc-800 pt-6 text-[11px] text-zinc-500 sm:flex-row sm:items-center">
          <p>© 2026 {SITE.brand} · {SITE.domain}</p>
          <p>
            Built by{" "}
            <a href={SITE.creatorUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-zinc-300 hover:text-amber-400">
              {SITE.creator}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
