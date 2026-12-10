export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-zinc-700 bg-zinc-900 shadow-inner">
        <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
          <defs>
            <radialGradient id="hdrLogoGrad" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="32%" stopColor="#fbbf24" />
              <stop offset="72%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#1e293b" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="22" fill="none" stroke="#52525b" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="16" fill="url(#hdrLogoGrad)" stroke="#fafafa" strokeWidth="1.5" />
          <circle cx="26" cy="24" r="3.5" fill="#ffffff" opacity="0.92" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-bold tracking-tight text-zinc-50">
            HDRI <span className="text-amber-400">Studio</span>
          </span>
          <span className="mt-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-zinc-400">
            by CodeLove
          </span>
        </span>
      )}
    </span>
  );
}
