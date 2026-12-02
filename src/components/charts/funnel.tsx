import { formatMoney } from "@/lib/format";

export interface FunnelStage {
  label: string;
  value: number;
  count: number;
}

// One hue stepped light to dark (sequential): later stages are closer to revenue.
const STEPS = ["#c9c0fb", "#ab9ef6", "#8e7cf0", "#7461e4", "#5a45cf"];

/**
 * Pipeline funnel. Each band's width is proportional to stage value, and every
 * band carries a visible label, so the chart reads without a legend.
 */
export function Funnel({ stages, title }: { stages: FunnelStage[]; title: string }) {
  const max = Math.max(...stages.map((s) => s.value), 1);
  return (
    <figure aria-label={title} className="flex flex-col gap-1.5">
      {stages.map((s, i) => {
        const pct = Math.max(18, (s.value / max) * 100);
        return (
          <div key={s.label} className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-3">
            <div className="flex justify-center" title={`${s.label}: ${formatMoney(s.value)} across ${s.count} opportunities`}>
              <div className="h-8 rounded-md transition-[width] duration-500" style={{ width: `${pct}%`, background: STEPS[i % STEPS.length] }} />
            </div>
            <div className="leading-tight">
              <p className="tabular text-sm font-semibold">{formatMoney(s.value)}</p>
              <p className="text-[0.6875rem] text-fg-muted">
                {s.label} · {s.count}
              </p>
            </div>
          </div>
        );
      })}
    </figure>
  );
}
