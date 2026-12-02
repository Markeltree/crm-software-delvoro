import Link from "next/link";
import { cn } from "@/components/ui/cn";

/** Laurel-leaf mark drawn in SVG so it stays crisp at every size. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("text-gold", className)} fill="currentColor">
      <path d="M16 3c1.6 2.4 1.6 5.4 0 8-1.6-2.6-1.6-5.6 0-8Z" />
      <path d="M16 12.5c2.9-.3 5.6 1 7 3.6-2.9.4-5.6-.9-7-3.6Z" opacity=".85" />
      <path d="M16 12.5c-2.9-.3-5.6 1-7 3.6 2.9.4 5.6-.9 7-3.6Z" opacity=".85" />
      <path d="M16 17.5c3.4-.2 6.4 1.6 7.8 4.6-3.4.2-6.4-1.6-7.8-4.6Z" opacity=".7" />
      <path d="M16 17.5c-3.4-.2-6.4 1.6-7.8 4.6 3.4.2 6.4-1.6 7.8-4.6Z" opacity=".7" />
      <path d="M11.2 5.6c2.4.9 3.9 3.1 3.9 5.6-2.4-.9-3.9-3.1-3.9-5.6Z" opacity=".6" />
      <path d="M20.8 5.6c-2.4.9-3.9 3.1-3.9 5.6 2.4-.9 3.9-3.1 3.9-5.6Z" opacity=".6" />
      <rect x="15.4" y="16" width="1.2" height="13" rx=".6" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 rounded-lg" aria-label="Delvoro CRM home">
      <LogoMark className="size-8 shrink-0" />
      {compact ? null : (
        <span className="leading-none">
          <span className="block font-serif text-[1.35rem] font-semibold tracking-[0.08em] text-fg">DELVORO</span>
          <span className="mt-0.5 block font-serif text-[0.5rem] font-semibold uppercase tracking-[0.16em] text-fg-muted">
            Financial Advisory Group
          </span>
        </span>
      )}
    </Link>
  );
}
