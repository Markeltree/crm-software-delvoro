"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import type { Task } from "@/lib/types";
import { daysFrom, formatRelativeDay } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";
import { useToast } from "@/components/ui/toast";
import { priorityTone } from "./labels";

interface TaskListProps {
  tasks: Task[];
  householdNames: Record<string, string>;
  showMeta?: boolean;
  /** Pass to control completion from a parent; otherwise the list keeps its own state. */
  onToggle?: (id: string, done: boolean) => void;
}

/** Checklist with optimistic completion; a real backend would persist via a Server Action. */
export function TaskList({ tasks, householdNames, showMeta = false, onToggle }: TaskListProps) {
  const [localDone, setLocalDone] = useState<Record<string, boolean>>(() => Object.fromEntries(tasks.map((t) => [t.id, t.done])));
  const done: Record<string, boolean> = onToggle ? Object.fromEntries(tasks.map((t) => [t.id, t.done])) : localDone;
  const { notify } = useToast();

  const toggle = (task: Task) => {
    const next = !done[task.id];
    if (onToggle) onToggle(task.id, next);
    else setLocalDone((d) => ({ ...d, [task.id]: next }));
    if (next) notify("Task completed", { body: task.title });
  };

  return (
    <ul className="flex flex-col">
      {tasks.map((task) => {
        const isDone = done[task.id];
        const overdue = !isDone && daysFrom(task.due) < 0;
        return (
          <li key={task.id} className="flex items-start gap-3 border-b border-line/70 py-3 last:border-0">
            <button
              type="button"
              role="checkbox"
              aria-checked={isDone}
              aria-label={`Mark “${task.title}” as ${isDone ? "not done" : "done"}`}
              onClick={() => toggle(task)}
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors",
                isDone ? "border-brand bg-brand text-white" : "border-line-strong hover:border-brand",
              )}
            >
              {isDone ? <Check className="size-3" strokeWidth={3} aria-hidden /> : null}
            </button>
            <div className="min-w-0 flex-1">
              <p className={cn("text-sm", isDone ? "text-fg-subtle line-through" : "text-fg")}>{task.title}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[0.6875rem] text-fg-muted">
                <span className={cn(overdue && "font-medium text-danger")}>{overdue ? `Overdue · ${formatRelativeDay(task.due)}` : formatRelativeDay(task.due)}</span>
                {task.householdId && householdNames[task.householdId] ? (
                  <>
                    <span aria-hidden>·</span>
                    <Link href={`/households/${task.householdId}`} className="hover:text-brand">
                      {householdNames[task.householdId]}
                    </Link>
                  </>
                ) : null}
              </p>
            </div>
            {showMeta ? (
              <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                <Badge>{task.trigger}</Badge>
                <Badge tone={priorityTone[task.priority]}>{task.priority}</Badge>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
