"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  meta?: string;
}

export function CustomSelect({
  label,
  value,
  options,
  onChange,
  placement = "bottom",
  className = "",
}: {
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placement?: "top" | "bottom";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnId = useId();
  const active = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative inline-flex flex-col ${className}`}>
      {label && (
        <label htmlFor={btnId} className="mb-1.5 text-[11px] font-medium text-subtle">
          {label}
        </label>
      )}
      <button
        id={btnId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 w-full items-center justify-between gap-2 rounded-full border border-line bg-bg/70 px-4 text-left text-[13px] font-medium text-fg transition hover:border-line-strong focus:border-accent/60 focus:outline-none"
      >
        <span className="truncate">{active?.label ?? value}</span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-subtle transition-transform ${open ? "rotate-180 text-fg" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={btnId}
          className={`absolute left-0 z-50 min-w-[200px] w-full max-h-64 overflow-y-auto rounded-xl border border-line-strong bg-elevated p-1.5 shadow-2xl shadow-black/60 ${
            placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition ${
                  selected ? "bg-white/[0.08] font-semibold text-fg" : "font-medium text-muted hover:bg-white/[0.05] hover:text-fg"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {opt.meta && (
                    <span className={`font-mono text-[10px] ${selected ? "text-muted" : "text-subtle"}`}>
                      {opt.meta}
                    </span>
                  )}
                  {selected && <Check className="h-3.5 w-3.5 text-accent" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
