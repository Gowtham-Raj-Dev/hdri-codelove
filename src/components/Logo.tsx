export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg viewBox="0 0 64 64" className="h-8 w-8 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="hdrLogoFrame" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#fb7185" />
          </linearGradient>
          <clipPath id="hdrLogoProbeClip">
            <circle cx="32" cy="32" r="19" />
          </clipPath>
          <linearGradient id="hdrLogoSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="60%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill="url(#hdrLogoFrame)" />
        <g clipPath="url(#hdrLogoProbeClip)">
          <rect x="13" y="13" width="38" height="20" fill="url(#hdrLogoSky)" />
          <rect x="13" y="33" width="38" height="18" fill="#0d0d13" />
          <circle cx="32" cy="31" r="4.5" fill="#fff" />
        </g>
        <circle cx="32" cy="32" r="19" fill="none" stroke="#fff" strokeWidth="3" />
      </svg>
      {!compact && <span className="font-heading text-[17px] font-semibold tracking-tight text-fg">HDRI Studio</span>}
    </span>
  );
}
