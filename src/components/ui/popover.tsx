"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "./cn";

interface PopoverProps {
  /** Renders the trigger; spread the given props onto a <button>. */
  trigger: (props: {
    "aria-expanded": boolean;
    "aria-controls": string;
    "aria-haspopup": "dialog" | "menu";
    onClick: () => void;
  }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "start" | "end";
  role?: "dialog" | "menu";
  label: string;
  className?: string;
}

/** Lightweight anchored panel: closes on outside click, Escape and route change by the caller. */
export function Popover({ trigger, children, align = "end", role = "dialog", label, className }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        (rootRef.current?.querySelector("[aria-controls]") as HTMLElement | null)?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={rootRef} className="relative">
      {trigger({ "aria-expanded": open, "aria-controls": id, "aria-haspopup": role, onClick: () => setOpen((o) => !o) })}
      {open ? (
        <div
          id={id}
          role={role}
          aria-label={label}
          className={cn(
            "animate-fade-in absolute top-full z-40 mt-2 rounded-2xl border border-line bg-panel shadow-pop",
            align === "end" ? "right-0" : "left-0",
            className,
          )}
        >
          {children(close)}
        </div>
      ) : null}
    </div>
  );
}
