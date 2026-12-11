import Link from "next/link";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";
import { NETWORK_COUNT, NETWORK_GROUPS } from "@/lib/network";

const ENVIRONMENTS = [
  ["/category/studio-softbox/", "Studio Softboxes"],
  ["/category/clear-sky/", "Clear Daylight Skies"],
  ["/category/sunset-dusk/", "Golden Hour & Dusk"],
  ["/category/neon-night/", "Neon & Cyber Night"],
  ["/studio/", "Custom Light Composer"],
] as const;

const DOCS = [
  ["/developers/", "Three.js & Blender Docs"],
  ["/license/", "CC0 1.0 License"],
  ["/privacy/", "Privacy Policy"],
  ["/terms/", "Terms of Use"],
  ["/contact/", "Contact"],
] as const;

const heading = "text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500";
const link = "text-sm text-zinc-400 transition-colors hover:text-amber-300";

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-3.5 w-3.5 ${className}`}>
      <path d="M8 16 16 8M9 8h7v7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-zinc-800/80 bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6">
        {/* brand + site links */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              Free CC0 HDRI skies and studio lighting. Preview real reflections on chrome, glass or your own .GLB model, then export 4K PNGs or cubemaps right in your browser.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-zinc-300">
              {["CC0 public domain", "No attribution", "Blender · UE5 · Three.js"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={heading}>Environments</h3>
            <ul className="mt-4 space-y-3">
              {ENVIRONMENTS.map(([href, label]) => (
                <li key={href}><Link href={href} className={link}>{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={heading}>Docs &amp; legal</h3>
            <ul className="mt-4 space-y-3">
              {DOCS.map(([href, label]) => (
                <li key={href}><Link href={href} className={link}>{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        {/* CodeLove network (admin t.js hides the sites switched off in admin) */}
        <nav aria-label="CodeLove network" data-cl-network-footer className="mt-12 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className={heading}>CodeLove network</h3>
              <p className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-100">{NETWORK_COUNT} free sites for creators &amp; developers</p>
            </div>
            <a href={SITE.brandUrl} data-cl-keep target="_blank" rel="noopener noreferrer" className="group inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300">
              Visit codelove.in <Arrow className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {NETWORK_GROUPS.map((g) => (
              <div key={g.title} className="min-w-0">
                <h4 className="text-xs font-semibold text-zinc-200">{g.title}</h4>
                <ul className="mt-3 space-y-2.5">
                  {g.sites.map((s) => {
                    const here = s.host === SITE.domain;
                    return (
                      <li key={s.host}>
                        <a
                          href={`https://${s.host}`}
                          title={s.desc}
                          {...(here ? { "aria-current": "page" as const } : { target: "_blank", rel: "noopener noreferrer" })}
                          className={here ? "inline-flex items-center gap-1.5 text-sm font-medium text-amber-300" : link}
                        >
                          {s.name}
                          {here && <span className="rounded-full bg-amber-400/15 px-1.5 py-px text-[10px] font-semibold text-amber-300">Here</span>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="mt-8 flex flex-col gap-3 border-t border-zinc-800 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {SITE.brand} · {SITE.domain}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy/" className="hover:text-zinc-200">Privacy</Link>
            <Link href="/terms/" className="hover:text-zinc-200">Terms</Link>
            <span>
              Built by{" "}
              <a href={SITE.creatorUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-zinc-300 hover:text-amber-300">
                {SITE.creator}
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
