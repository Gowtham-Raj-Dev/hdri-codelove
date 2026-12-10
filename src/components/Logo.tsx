export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="grid h-9 w-9 shrink-0 place-items-center">
        <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true">
          <defs>
            <clipPath id="hdrLogoProbeClip">
              <circle cx="32" cy="32" r="22" />
            </clipPath>
            <linearGradient id="hdrLogoSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="65%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#fef3c7" />
            </linearGradient>
            <linearGradient id="hdrLogoGround" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="30%" stopColor="#27272a" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="18" fill="#09090b" stroke="#f59e0b" strokeWidth="3" />
          <g clipPath="url(#hdrLogoProbeClip)">
            <rect x="10" y="10" width="44" height="23" fill="url(#hdrLogoSky)" />
            <rect x="10" y="33" width="44" height="21" fill="url(#hdrLogoGround)" />
            <circle cx="24" cy="22" r="5.5" fill="#ffffff" />
            <ellipse cx="41" cy="21" rx="7" ry="3.5" fill="#ffffff" opacity="0.88" transform="rotate(-18 41 21)" />
          </g>
          <circle cx="32" cy="32" r="22" fill="none" stroke="#ffffff" strokeWidth="2.4" opacity="0.9" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-[15px] font-bold tracking-tight text-zinc-50">
            HDRI <span className="text-amber-400">Studio</span>
          </span>
          <span className="mt-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
            by CodeLove
          </span>
        </span>
      )}
    </span>
  );
}
