import type { ReactNode } from "react";

/** Shared button + section styles (same shapes as models.codelove.in). */
export const button = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm font-semibold text-fg transition hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  ghost: "inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-fg",
};

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">{children}</p>;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6 sm:mb-10">
      <div className="max-w-2xl space-y-3">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Tag className={`font-semibold tracking-tight ${Tag === "h1" ? "text-3xl sm:text-5xl" : "text-3xl sm:text-4xl"}`}>{title}</Tag>
        {description && <p className="text-base leading-relaxed text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
