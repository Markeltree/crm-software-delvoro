"use client";

import { useState } from "react";
import { formatMoney, formatPercent } from "@/lib/format";
import { cn } from "@/components/ui/cn";

export interface DonutDatum {
  label: string;
  value: number;
}

// Categorical slots in fixed order; colour follows the category, not its rank.
const SERIES = ["var(--color-series-1)", "var(--color-series-2)", "var(--color-series-3)", "var(--color-series-4)", "var(--color-series-5)"];

interface DonutChartProps {
  data: DonutDatum[];
  centerLabel: string;
  /** Accessible name for the chart and its table. */
  title: string;
}

/**
 * Allocation donut with a legend table. Hovering or focusing a legend row (or a
 * segment) highlights it and shows its value in the centre. The legend always
 * prints names, values and shares, so identity never relies on colour alone.
 */
export function DonutChart({ data, centerLabel, title }: DonutChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const size = 168;
  const stroke = 26;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = 2.5;

  // Each segment starts where the previous ones end (running sum of lengths).
  const lengths = data.map((d) => (d.value / total) * c);
  const segments = lengths.map((len, i) => ({
    i,
    dash: Math.max(len - gap, 0.5),
    offset: lengths.slice(0, i).reduce((s, l) => s + l, 0),
  }));

  const shown = active === null ? null : data[active];

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${formatPercent(d.value / total, { digits: 0 })}`).join(", ")}`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-sunken)" strokeWidth={stroke} />
          {segments.map((s) => (
            <circle
              key={s.i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={SERIES[s.i % SERIES.length]}
              strokeWidth={active === s.i ? stroke + 6 : stroke}
              strokeDasharray={`${s.dash} ${c}`}
              strokeDashoffset={-s.offset}
              className="cursor-pointer transition-[stroke-width,opacity] duration-150"
              opacity={active === null || active === s.i ? 1 : 0.35}
              onPointerEnter={() => setActive(s.i)}
              onPointerLeave={() => setActive(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="tabular text-xl font-semibold tracking-tight">{formatMoney(shown ? shown.value : total)}</p>
            <p className="mt-0.5 max-w-24 text-[0.6875rem] leading-tight text-fg-muted">{shown ? shown.label : centerLabel}</p>
          </div>
        </div>
      </div>

      <table className="w-full text-xs">
        <caption className="sr-only">{title}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Value</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr
              key={d.label}
              tabIndex={0}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={cn("cursor-default outline-none transition-colors [&>*]:py-1.5", active === i && "text-fg")}
            >
              <th scope="row" className="pr-3 text-left font-normal text-fg-muted">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: SERIES[i % SERIES.length] }} />
                  <span className={cn(active === i && "font-medium text-fg")}>{d.label}</span>
                </span>
              </th>
              <td className="tabular pr-3 text-right font-medium text-fg">{formatMoney(d.value)}</td>
              <td className="tabular w-10 text-right text-fg-muted">{formatPercent(d.value / total, { digits: 0 })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
