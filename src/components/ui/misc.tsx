import type { ReactNode } from "react";
import { cn } from "./cn";

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-fg sm:text-[1.75rem]">{title}</h1>
        {description ? <p className="mt-1 text-sm text-fg-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const fills = {
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-[#e08a00]",
  danger: "bg-danger",
};

export function Progress({
  value,
  max = 100,
  label,
  tone = "brand",
  className,
}: {
  value: number;
  max?: number;
  label: string;
  tone?: keyof typeof fills;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-brand-soft", className)}
    >
      <div className={cn("h-full rounded-full", fills[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 px-6 py-12 text-center", className)}>
      {icon ? <div className="mb-1 grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand [&_svg]:size-5">{icon}</div> : null}
      <p className="text-sm font-semibold text-fg">{title}</p>
      {body ? <p className="max-w-sm text-xs text-fg-muted">{body}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

/** Rounded icon tile used beside KPI values and list rows. */
export function IconTile({ children, tone = "brand", className }: { children: ReactNode; tone?: "brand" | "pink" | "amber" | "green" | "blue"; className?: string }) {
  const tones = {
    brand: "bg-brand-soft text-brand",
    pink: "bg-[#fdebf2] text-[#c2477a]",
    amber: "bg-[#fdf1dc] text-[#b06d00]",
    green: "bg-success-soft text-success",
    blue: "bg-info-soft text-info",
  };
  return <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-5", tones[tone], className)}>{children}</span>;
}

export function Delta({ value, suffix }: { value: string; suffix?: string }) {
  const negative = value.startsWith("-") || value.startsWith("−");
  return (
    <p className="mt-1 text-xs text-fg-muted">
      <span className={cn("font-medium", negative ? "text-danger" : "text-success")}>
        {negative ? "↓" : "↑"} {value.replace(/^[-−+]/, "")}
      </span>{" "}
      {suffix}
    </p>
  );
}
