"use client";

import { useState } from "react";
import { BarChart3, BookOpen, CalendarClock, ClipboardCheck, Download, HeartPulse, Loader2, Play, Target } from "lucide-react";
import type { ReportDefinition } from "@/lib/types";
import { formatAgo } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { useToast } from "@/components/ui/toast";

const CATEGORIES = ["All", "Book of Business", "Pipeline", "Retention", "Compliance", "Activity"] as const;

const categoryIcon: Record<ReportDefinition["category"], typeof BarChart3> = {
  "Book of Business": BookOpen,
  Pipeline: Target,
  Retention: HeartPulse,
  Compliance: ClipboardCheck,
  Activity: BarChart3,
};

export function ReportLibrary({ reports }: { reports: ReportDefinition[] }) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [running, setRunning] = useState<string | null>(null);
  const [ran, setRan] = useState<Set<string>>(new Set());
  const { notify } = useToast();

  const visible = reports.filter((r) => category === "All" || r.category === category);

  const run = async (r: ReportDefinition) => {
    setRunning(r.id);
    await new Promise((res) => setTimeout(res, 900));
    setRunning(null);
    setRan((s) => new Set(s).add(r.id));
    notify("Report generated", { body: `${r.name} is ready to download.` });
  };

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Filter by category" className="flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn(
              "whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors",
              category === c ? "border-brand bg-brand text-white" : "border-line bg-panel text-fg-muted hover:text-fg",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {visible.map((r) => {
          const Icon = categoryIcon[r.category];
          const isRunning = running === r.id;
          return (
            <li key={r.id}>
              <Card className="flex h-full flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">{r.name}</h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{r.description}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[0.6875rem] text-fg-muted">
                  <Badge>{r.category}</Badge>
                  <span className="flex items-center gap-1">
                    <CalendarClock className="size-3" aria-hidden />
                    {r.schedule}
                  </span>
                  <span aria-hidden>·</span>
                  <span>Last run {ran.has(r.id) ? "just now" : formatAgo(r.lastRun)}</span>
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[0.6875rem] text-fg-subtle">Owner: {r.owner}</span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" aria-label={`Download latest ${r.name}`} onClick={() => notify("Download started", { body: `${r.name}.pdf`, tone: "info" })}>
                      <Download aria-hidden />
                    </Button>
                    <Button size="sm" variant="primary" disabled={isRunning} onClick={() => run(r)} aria-label={`Run ${r.name} now`}>
                      {isRunning ? <Loader2 className="animate-spin" aria-hidden /> : <Play aria-hidden />}
                      {isRunning ? "Running…" : "Run now"}
                    </Button>
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
