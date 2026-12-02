import { Progress } from "@/components/ui/misc";

/** Labelled horizontal bars for scores on a fixed scale (0 – max). */
export function ScoreBars({ items, max = 5 }: { items: { label: string; score: number }[]; max?: number }) {
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((d) => (
        <li key={d.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)_2rem] items-center gap-3 text-xs">
          <span className="truncate text-fg-muted">{d.label}</span>
          <Progress value={d.score} max={max} label={`${d.label} score`} />
          <span className="tabular text-right font-medium">{d.score.toFixed(1)}</span>
        </li>
      ))}
    </ul>
  );
}
