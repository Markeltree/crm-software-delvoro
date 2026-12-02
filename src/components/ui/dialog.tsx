"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "./cn";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** "center" for forms, "side" for detail drawers. */
  variant?: "center" | "side";
  className?: string;
}

/**
 * Built on the native <dialog> element: the browser provides the focus trap,
 * Escape-to-close, inert background and top-layer stacking.
 */
export function Dialog({ open, onClose, title, description, children, footer, variant = "center", className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        "m-0 max-h-dvh max-w-none bg-transparent p-0 text-fg backdrop:bg-[#1c1a2e]/30 backdrop:backdrop-blur-[2px]",
        variant === "center" ? "fixed inset-0 m-auto h-fit w-[min(34rem,calc(100vw-2rem))]" : "fixed inset-y-0 left-auto right-0 h-dvh w-[min(30rem,100vw)]",
      )}
    >
      {open ? (
        <div
          className={cn(
            "flex max-h-[inherit] flex-col bg-panel shadow-pop",
            variant === "center" ? "animate-fade-in rounded-2xl border border-line" : "animate-slide-in h-full border-l border-line",
            className,
          )}
        >
          <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h2 id={titleId} className="text-base font-semibold">
                {title}
              </h2>
              {description ? (
                <p id={descId} className="mt-0.5 text-xs text-fg-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 grid size-8 place-items-center rounded-lg text-fg-subtle hover:bg-sunken hover:text-fg"
            >
              <X className="size-4" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer ? <footer className="flex justify-end gap-2 border-t border-line px-6 py-4">{footer}</footer> : null}
        </div>
      ) : null}
    </dialog>
  );
}
