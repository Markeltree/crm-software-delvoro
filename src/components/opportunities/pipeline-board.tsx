"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarClock, GripVertical } from "lucide-react";
import type { Opportunity, OpportunityStage } from "@/lib/types";
import { formatMoney, formatPercent, formatShortDate } from "@/lib/format";
import { STAGES } from "@/components/shared/labels";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { Select } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

const stageAccent: Record<OpportunityStage, string> = {
  Prospecting: "bg-[#c9c0fb]",
  Discovery: "bg-[#ab9ef6]",
  Proposal: "bg-[#8e7cf0]",
  Negotiation: "bg-[#7461e4]",
  Closing: "bg-[#5a45cf]",
};

/**
 * Kanban pipeline. Cards move by drag and drop, or with the arrow buttons for
 * keyboard and touch users (drag and drop alone is not accessible).
 */
export function PipelineBoard({ initial, advisorNames }: { initial: Opportunity[]; advisorNames: Record<string, string> }) {
  const [items, setItems] = useState(initial);
  const [advisor, setAdvisor] = useState("all");
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<OpportunityStage | null>(null);
  const { notify } = useToast();

  const visible = useMemo(() => items.filter((o) => advisor === "all" || o.advisorId === advisor), [items, advisor]);

  const totals = useMemo(() => {
    const open = visible.reduce((s, o) => s + o.value, 0);
    const weighted = visible.reduce((s, o) => s + o.value * o.probability, 0);
    const closingSoon = visible.filter((o) => o.stage === "Closing" || o.stage === "Negotiation").reduce((s, o) => s + o.value, 0);
    return { open, weighted, closingSoon, count: visible.length };
  }, [visible]);

  const move = (id: string, stage: OpportunityStage) => {
    const opp = items.find((o) => o.id === id);
    if (!opp || opp.stage === stage) return;
    setItems((list) => list.map((o) => (o.id === id ? { ...o, stage } : o)));
    notify(`Moved to ${stage}`, { body: `${opp.name} · ${formatMoney(opp.value)}` });
  };

  const step = (o: Opportunity, dir: -1 | 1) => {
    const next = STAGES[STAGES.indexOf(o.stage) + dir];
    if (next) move(o.id, next);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Open pipeline", value: formatMoney(totals.open) },
          { label: "Probability-weighted", value: formatMoney(totals.weighted) },
          { label: "Negotiation + closing", value: formatMoney(totals.closingSoon) },
          { label: "Open opportunities", value: String(totals.count) },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-fg-muted">{s.label}</p>
            <p className="tabular mt-1.5 text-2xl font-semibold tracking-tight">{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-fg-muted">Drag cards between stages, or use the arrows on each card.</p>
        <Select aria-label="Filter by advisor" value={advisor} onChange={(e) => setAdvisor(e.target.value)} className="w-48">
          <option value="all">All advisors</option>
          {Object.entries(advisorNames).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
      </div>

      <div className="-mx-2 overflow-x-auto px-2 pb-2">
        <ol className="grid min-w-[72rem] grid-cols-5 gap-3" aria-label="Pipeline stages">
          {STAGES.map((stage) => {
            const cards = visible.filter((o) => o.stage === stage);
            const value = cards.reduce((s, o) => s + o.value, 0);
            return (
              <li
                key={stage}
                aria-label={`${stage}: ${cards.length} opportunities, ${formatMoney(value)}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStage(stage);
                }}
                onDragLeave={() => setOverStage((s) => (s === stage ? null : s))}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragId) move(dragId, stage);
                  setDragId(null);
                  setOverStage(null);
                }}
                className={cn(
                  "flex min-h-[28rem] flex-col gap-2.5 rounded-2xl border border-line bg-sunken/70 p-2.5 transition-colors",
                  overStage === stage && "border-brand bg-brand-soft/60",
                )}
              >
                <div className="px-1.5 pt-1">
                  <div className="flex items-center gap-2">
                    <span aria-hidden className={cn("size-2.5 rounded-full", stageAccent[stage])} />
                    <h2 className="text-sm font-semibold">{stage}</h2>
                    <span className="ml-auto rounded-md bg-panel px-1.5 py-0.5 text-[0.6875rem] font-medium text-fg-muted">{cards.length}</span>
                  </div>
                  <p className="tabular mt-1 text-xs text-fg-muted">{formatMoney(value)}</p>
                </div>
                <ul className="flex flex-col gap-2.5">
                  {cards.map((o) => {
                    const i = STAGES.indexOf(o.stage);
                    return (
                      <li
                        key={o.id}
                        draggable
                        onDragStart={(e) => {
                          setDragId(o.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setOverStage(null);
                        }}
                        className={cn("group cursor-grab rounded-xl border border-line bg-panel p-3 shadow-card transition-opacity active:cursor-grabbing", dragId === o.id && "opacity-40")}
                      >
                        <div className="flex items-start gap-1.5">
                          <GripVertical className="mt-0.5 size-3.5 shrink-0 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium leading-snug">{o.name}</p>
                            {o.householdId ? (
                              <Link href={`/households/${o.householdId}`} className="text-xs text-fg-muted hover:text-brand">
                                {o.prospect}
                              </Link>
                            ) : (
                              <p className="text-xs text-fg-muted">{o.prospect}</p>
                            )}
                          </div>
                        </div>
                        <div className="mt-3 flex items-end justify-between">
                          <div>
                            <p className="tabular text-base font-semibold">{formatMoney(o.value)}</p>
                            <p className="text-[0.6875rem] text-fg-muted">{formatPercent(o.probability, { digits: 0 })} likely</p>
                          </div>
                          <Badge tone={o.source === "Existing Client" ? "brand" : "neutral"}>{o.source}</Badge>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                          <span className="flex items-center gap-1.5 text-[0.6875rem] text-fg-muted">
                            <Avatar name={advisorNames[o.advisorId]} size="xs" />
                            <CalendarClock className="size-3" aria-hidden />
                            {formatShortDate(o.expectedClose)}
                          </span>
                          <span className="flex gap-0.5">
                            <button
                              type="button"
                              disabled={i === 0}
                              onClick={() => step(o, -1)}
                              aria-label={`Move ${o.name} back to ${STAGES[i - 1] ?? "previous stage"}`}
                              className="grid size-6 place-items-center rounded-md text-fg-subtle hover:bg-sunken hover:text-fg disabled:opacity-30"
                            >
                              <ArrowLeft className="size-3.5" aria-hidden />
                            </button>
                            <button
                              type="button"
                              disabled={i === STAGES.length - 1}
                              onClick={() => step(o, 1)}
                              aria-label={`Advance ${o.name} to ${STAGES[i + 1] ?? "next stage"}`}
                              className="grid size-6 place-items-center rounded-md text-fg-subtle hover:bg-sunken hover:text-fg disabled:opacity-30"
                            >
                              <ArrowRight className="size-3.5" aria-hidden />
                            </button>
                          </span>
                        </div>
                      </li>
                    );
                  })}
                  {cards.length === 0 ? <li className="rounded-xl border border-dashed border-line-strong px-3 py-6 text-center text-xs text-fg-subtle">Drop an opportunity here</li> : null}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
