"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { primaryNav, settingsNav, toolNav } from "./nav";

export interface SearchEntry {
  id: string;
  label: string;
  sublabel?: string;
  href: string;
  group: "Households" | "People" | "Pages";
}

const pageEntries: SearchEntry[] = [...primaryNav, ...toolNav, settingsNav]
  .filter((item, i, all) => all.findIndex((x) => x.href === item.href) === i)
  .map((item) => ({ id: `page-${item.href}`, label: item.label, href: item.href, group: "Pages" as const }));

const GROUP_ORDER: SearchEntry["group"][] = ["Pages", "Households", "People"];

/** Ctrl/Cmd+K search across pages, households and people (ARIA combobox + listbox). */
export function CommandPalette({ open, onClose, entries }: { open: boolean; onClose: () => void; entries: SearchEntry[] }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      inputRef.current?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...pageEntries, ...entries];
    const matched = q ? all.filter((e) => `${e.label} ${e.sublabel ?? ""}`.toLowerCase().includes(q)) : all.filter((e) => e.group !== "People").slice(0, 12);
    return GROUP_ORDER.flatMap((g) => matched.filter((e) => e.group === g)).slice(0, 14);
  }, [query, entries]);

  const close = () => {
    setQuery("");
    setCursor(0);
    onClose();
  };

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    close();
    router.push(entry.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(results.length - 1, c + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[cursor]);
    }
  };

  const activeId = results[cursor] ? `${listId}-${results[cursor].id}` : undefined;

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      aria-label="Search"
      className="fixed inset-x-0 top-[12vh] m-auto h-fit w-[min(38rem,calc(100vw-2rem))] max-w-none bg-transparent p-0 backdrop:bg-[#1c1a2e]/30 backdrop:backdrop-blur-[2px]"
    >
      {open ? (
        <div className="animate-fade-in overflow-hidden rounded-2xl border border-line bg-panel text-fg shadow-pop">
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="size-4 text-fg-subtle" aria-hidden />
            <input
              ref={inputRef}
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={activeId}
              aria-autocomplete="list"
              aria-label="Search households, people and pages"
              placeholder="Search households, people and pages…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              onKeyDown={onKeyDown}
              className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-fg-subtle"
            />
            <kbd className="rounded-md border border-line bg-sunken px-1.5 py-0.5 font-mono text-[0.625rem] text-fg-muted">Esc</kbd>
          </div>
          <ul id={listId} role="listbox" aria-label="Results" className="max-h-[min(24rem,60vh)] overflow-y-auto p-2">
            {results.length === 0 ? (
              <li className="px-3 py-10 text-center text-sm text-fg-muted">No matches for “{query}”.</li>
            ) : (
              results.map((entry, i) => {
                const showGroup = i === 0 || results[i - 1].group !== entry.group;
                return (
                  <li key={entry.id} role="presentation">
                    {showGroup ? <p className="px-3 pb-1 pt-2.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-fg-subtle">{entry.group}</p> : null}
                    <div
                      id={`${listId}-${entry.id}`}
                      role="option"
                      aria-selected={i === cursor}
                      onPointerMove={() => setCursor(i)}
                      onClick={() => go(entry)}
                      className={cn("flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm", i === cursor && "bg-brand-soft")}
                    >
                      <span className="min-w-0">
                        <span className={cn("block truncate font-medium", i === cursor && "text-brand-strong")}>{entry.label}</span>
                        {entry.sublabel ? <span className="block truncate text-xs text-fg-muted">{entry.sublabel}</span> : null}
                      </span>
                      {i === cursor ? <CornerDownLeft className="size-3.5 shrink-0 text-brand" aria-hidden /> : null}
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </dialog>
  );
}
