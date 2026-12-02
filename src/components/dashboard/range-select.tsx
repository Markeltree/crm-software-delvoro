"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";

const RANGES = ["Today", "This Week", "This Month", "This Quarter"] as const;

export function RangeSelect() {
  const [range, setRange] = useState<(typeof RANGES)[number]>("This Week");
  return (
    <label className="relative flex h-10 items-center gap-2 rounded-xl border border-line bg-panel pl-3 pr-3 text-sm hover:border-line-strong">
      <span className="sr-only">Date range</span>
      <CalendarDays className="size-4 text-fg-subtle" aria-hidden />
      <select value={range} onChange={(e) => setRange(e.target.value as (typeof RANGES)[number])} className="appearance-none bg-transparent pr-1 font-medium outline-none">
        {RANGES.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
    </label>
  );
}
