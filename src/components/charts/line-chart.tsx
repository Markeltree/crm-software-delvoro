"use client";

import { useId, useState } from "react";

interface LineChartProps {
  data: { label: string; value: number }[];
  format: (v: number) => string;
  title: string;
  height?: number;
}

/**
 * Single-series area line with a crosshair tooltip. Pointer and keyboard
 * (arrow keys once focused) both move the crosshair.
 */
export function LineChart({ data, format, title, height = 220 }: LineChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const gradientId = useId();
  const width = 640;
  const pad = { top: 16, right: 12, bottom: 28, left: 48 };
  const values = data.map((d) => d.value);
  const min = Math.floor(Math.min(...values) * 0.98 * 10) / 10;
  const max = Math.ceil(Math.max(...values) * 1.01 * 10) / 10;
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const x = (i: number) => pad.left + (i / (data.length - 1)) * innerW;
  const y = (v: number) => pad.top + (1 - (v - min) / (max - min)) * innerH;
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const area = `${line} L${x(data.length - 1)},${pad.top + innerH} L${pad.left},${pad.top + innerH} Z`;
  const ticks = Array.from({ length: 4 }, (_, i) => min + ((max - min) * i) / 3);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    const i = Math.round(((px - pad.left) / innerW) * (data.length - 1));
    setActive(Math.max(0, Math.min(data.length - 1, i)));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setActive((a) => {
      const cur = a ?? data.length - 1;
      return Math.max(0, Math.min(data.length - 1, cur + (e.key === "ArrowRight" ? 1 : -1)));
    });
  };

  const point = active === null ? null : data[active];

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full touch-none outline-none"
        role="img"
        aria-label={`${title}. ${data[0].label} ${format(data[0].value)} to ${data[data.length - 1].label} ${format(data[data.length - 1].value)}. Use arrow keys to inspect months.`}
        tabIndex={0}
        onPointerMove={onMove}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--color-brand)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeDasharray="3 4" />
            <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-fg-subtle text-[11px]">
              {format(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => (
          <text key={d.label} x={x(i)} y={height - 8} textAnchor="middle" className="fill-fg-subtle text-[11px]">
            {d.label}
          </text>
        ))}
        <path d={area} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke="var(--color-brand)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {point && active !== null ? (
          <g>
            <line x1={x(active)} x2={x(active)} y1={pad.top} y2={pad.top + innerH} stroke="var(--color-line-strong)" />
            <circle cx={x(active)} cy={y(point.value)} r="5" fill="var(--color-brand)" stroke="var(--color-panel)" strokeWidth="2" />
          </g>
        ) : null}
      </svg>
      {point && active !== null ? (
        <div
          role="status"
          className="pointer-events-none absolute top-1 -translate-x-1/2 rounded-lg border border-line bg-panel px-2.5 py-1.5 text-xs shadow-pop"
          style={{ left: `${(x(active) / width) * 100}%` }}
        >
          <p className="text-fg-muted">{point.label}</p>
          <p className="tabular font-semibold">{format(point.value)}</p>
        </div>
      ) : null}
    </div>
  );
}
