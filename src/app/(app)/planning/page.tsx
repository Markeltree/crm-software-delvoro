import type { Metadata } from "next";
import Link from "next/link";
import { getHouseholds, getTasks } from "@/lib/api";
import { daysFrom, formatRelativeDay, formatShortDate } from "@/lib/format";
import { TaskQueue } from "@/components/planning/task-queue";
import { QuickCreate } from "@/components/shared/quick-create";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Planning" };

// Firm-defined touchpoint standards the cadence engine schedules against.
const STANDARDS = [
  { tier: "Platinum", reviews: "Quarterly review", touch: "Contact every 30 days", extras: "Annual family meeting" },
  { tier: "Gold", reviews: "Semi-annual review", touch: "Contact every 45 days", extras: "Annual plan update" },
  { tier: "Silver", reviews: "Annual review", touch: "Contact every 60 days", extras: "Mid-year check-in" },
];

export default async function PlanningPage() {
  const [tasks, households] = await Promise.all([getTasks(), getHouseholds()]);
  const householdNames = Object.fromEntries(households.map((h) => [h.id, h.name]));
  const cycle = [...households].sort((a, b) => a.nextReview.localeCompare(b.nextReview)).slice(0, 7);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Planning & Cadence"
        description="Your prioritised daily queue, generated from review schedules, life events, anniversaries and firm touchpoint standards."
        actions={<QuickCreate label="Add Task" defaultKind="Task" lockKind households={households.map(({ id, name }) => ({ id, name }))} />}
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <TaskQueue tasks={tasks} householdNames={householdNames} />

        <div className="flex flex-col gap-4">
          <Card aria-labelledby="cycle-h">
            <CardHeader id="cycle-h" title="Review Cycle" description="Next scheduled reviews" />
            <CardBody>
              <ul className="flex flex-col gap-3">
                {cycle.map((h) => {
                  const d = daysFrom(h.nextReview);
                  return (
                    <li key={h.id}>
                      <Link href={`/households/${h.id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-sunken">
                        <Avatar name={h.name} size="sm" className="rounded-lg" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{h.name}</span>
                          <span className="block text-[0.6875rem] text-fg-muted">{formatShortDate(h.nextReview)}</span>
                        </span>
                        <span className={cn("text-xs font-medium", d <= 2 ? "text-brand-strong" : "text-fg-muted")}>{formatRelativeDay(h.nextReview)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </CardBody>
          </Card>

          <Card aria-labelledby="standards-h">
            <CardHeader id="standards-h" title="Touchpoint Standards" description="Set by firm leadership" />
            <CardBody>
              <ul className="flex flex-col gap-3">
                {STANDARDS.map((s) => (
                  <li key={s.tier} className="rounded-xl border border-line bg-sunken/60 p-3">
                    <Badge tone={s.tier === "Platinum" ? "brand" : s.tier === "Gold" ? "warning" : "neutral"}>{s.tier}</Badge>
                    <ul className="mt-2 flex flex-col gap-0.5 text-xs text-fg-muted">
                      <li>{s.reviews}</li>
                      <li>{s.touch}</li>
                      <li>{s.extras}</li>
                    </ul>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
