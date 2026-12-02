"use client";

import { useMemo, useState } from "react";
import { CircleCheckBig } from "lucide-react";
import type { Task } from "@/lib/types";
import { daysFrom } from "@/lib/format";
import { TaskList } from "@/components/shared/task-list";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/ui/misc";

const TRIGGERS = ["All", "Review cycle", "Life event", "Anniversary", "No contact", "Compliance", "Manual"] as const;
const WINDOWS = [
  { key: "open", label: "Open" },
  { key: "overdue", label: "Overdue" },
  { key: "today", label: "Today" },
  { key: "week", label: "Next 7 days" },
  { key: "done", label: "Completed" },
] as const;

const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

export function TaskQueue({ tasks: initial, householdNames }: { tasks: Task[]; householdNames: Record<string, string> }) {
  const [tasks, setTasks] = useState(initial);
  const [trigger, setTrigger] = useState<(typeof TRIGGERS)[number]>("All");
  const [view, setView] = useState<(typeof WINDOWS)[number]["key"]>("open");

  const counts = useMemo(
    () => ({
      open: tasks.filter((t) => !t.done).length,
      overdue: tasks.filter((t) => !t.done && daysFrom(t.due) < 0).length,
      today: tasks.filter((t) => !t.done && daysFrom(t.due) === 0).length,
      week: tasks.filter((t) => !t.done && daysFrom(t.due) >= 0 && daysFrom(t.due) <= 7).length,
      done: tasks.filter((t) => t.done).length,
    }),
    [tasks],
  );

  const visible = useMemo(() => {
    const inWindow = (t: Task) => {
      const d = daysFrom(t.due);
      switch (view) {
        case "open":
          return !t.done;
        case "overdue":
          return !t.done && d < 0;
        case "today":
          return !t.done && d === 0;
        case "week":
          return !t.done && d >= 0 && d <= 7;
        case "done":
          return t.done;
      }
    };
    return tasks
      .filter((t) => inWindow(t) && (trigger === "All" || t.trigger === trigger))
      .sort((a, b) => a.due.localeCompare(b.due) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
  }, [tasks, view, trigger]);

  return (
    <Card className="flex flex-col">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-t-2xl border-b border-line bg-line sm:grid-cols-5">
        {WINDOWS.map((w) => (
          <button
            key={w.key}
            type="button"
            aria-pressed={view === w.key}
            onClick={() => setView(w.key)}
            className={cn("flex flex-col items-start bg-panel px-4 py-3 text-left transition-colors", view === w.key ? "bg-brand-soft/70" : "hover:bg-sunken")}
          >
            <span className={cn("text-xs", view === w.key ? "font-medium text-brand-strong" : "text-fg-muted")}>{w.label}</span>
            <span className={cn("tabular text-xl font-semibold", w.key === "overdue" && counts.overdue > 0 && "text-danger")}>{counts[w.key]}</span>
          </button>
        ))}
      </div>
      <div role="group" aria-label="Filter by trigger" className="flex gap-1.5 overflow-x-auto border-b border-line px-4 py-3">
        {TRIGGERS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={trigger === t}
            onClick={() => setTrigger(t)}
            className={cn("whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors", trigger === t ? "bg-fg text-white" : "bg-sunken text-fg-muted hover:text-fg")}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="px-5 py-2">
        {visible.length === 0 ? (
          <EmptyState icon={<CircleCheckBig />} title="Nothing here" body="No tasks match this view. Your cadence engine will add new ones as reviews and events come up." />
        ) : (
          <TaskList tasks={visible} householdNames={householdNames} showMeta onToggle={(id, done) => setTasks((list) => list.map((t) => (t.id === id ? { ...t, done } : t)))} />
        )}
      </div>
    </Card>
  );
}
