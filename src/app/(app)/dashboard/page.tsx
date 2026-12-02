import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, CircleDollarSign, HeartPulse, Target, UsersRound } from "lucide-react";
import {
  getBookAllocation,
  getCurrentUser,
  getDrivers,
  getEvents,
  getHouseholds,
  getOpportunities,
  getOverview,
  getRecentActivity,
  getTasks,
} from "@/lib/api";
import { formatAgo, formatMoney, formatPercent, formatShortDate, healthLabel } from "@/lib/format";
import { DonutChart } from "@/components/charts/donut-chart";
import { Funnel } from "@/components/charts/funnel";
import { ScoreBars } from "@/components/charts/score-bars";
import { Sparkline } from "@/components/charts/sparkline";
import { activityMeta, STAGES } from "@/components/shared/labels";
import { QuickCreate } from "@/components/shared/quick-create";
import { StatCard } from "@/components/shared/stat-card";
import { TaskList } from "@/components/shared/task-list";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Delta, IconTile, PageHeader } from "@/components/ui/misc";
import { RangeSelect } from "@/components/dashboard/range-select";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [user, overview, allocation, households, events, opportunities, activity, tasks, drivers] = await Promise.all([
    getCurrentUser(),
    getOverview(),
    getBookAllocation(),
    getHouseholds(),
    getEvents(),
    getOpportunities(),
    getRecentActivity(4),
    getTasks(),
    getDrivers(),
  ]);

  const householdNames = Object.fromEntries(households.map((h) => [h.id, h.name]));
  const reviews = events.filter((e) => e.advisorId === user.id && e.type !== "Discovery").slice(0, 4);
  const myTasks = tasks.filter((t) => t.advisorId === user.id && !t.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4);
  const funnel = STAGES.map((stage) => {
    const inStage = opportunities.filter((o) => o.stage === stage);
    return { label: stage, value: inStage.reduce((s, o) => s + o.value, 0), count: inStage.length };
  });
  const health = healthLabel(overview.relationshipHealth);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Advisor Daily Overview"
        description={`Welcome back, ${user.firstName}. Here’s what’s happening with your clients today.`}
        actions={
          <>
            <QuickCreate households={households.map(({ id, name }) => ({ id, name }))} />
            <RangeSelect />
          </>
        }
      />

      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1.6fr_1fr_1fr_1fr]">
        <StatCard
          label="Total Households"
          value={overview.households}
          icon={<IconTile><UsersRound /></IconTile>}
          footer={<Delta value={String(overview.householdsNew)} suffix="this month" />}
        />
        <StatCard
          label="Total AUM"
          value={formatMoney(overview.aum)}
          icon={<IconTile><CircleDollarSign /></IconTile>}
          visual={<Sparkline data={overview.aumHistory} className="h-10 w-full" />}
          footer={<Delta value={formatPercent(overview.aumChange)} suffix="vs last month" />}
        />
        <StatCard
          label="Open Opportunities"
          value={overview.openOpportunities}
          icon={<IconTile tone="pink"><Target /></IconTile>}
          footer={<Delta value={String(overview.opportunitiesNew)} suffix="this week" />}
        />
        <StatCard
          label="Activities Due"
          value={overview.activitiesDue}
          icon={<IconTile tone="amber"><CalendarCheck /></IconTile>}
          footer="Due in the next 7 days"
        />
        <StatCard
          label="Relationship Health"
          value={overview.relationshipHealth.toFixed(1)}
          icon={<IconTile tone="green"><HeartPulse /></IconTile>}
          footer={<span className="font-medium text-success">{health.label}</span>}
        />
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <Card aria-labelledby="reviews-h">
          <CardHeader id="reviews-h" title="Upcoming Reviews" action={<ButtonLink href="/calendar" variant="ghost" size="sm">Calendar</ButtonLink>} />
          <CardBody>
            <ul className="flex flex-col gap-1">
              {reviews.map((e) => (
                <li key={e.id}>
                  <Link href={`/households/${e.householdId}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-sunken">
                    <Avatar name={e.title} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{e.title}</p>
                      <p className="truncate text-xs text-fg-muted">{e.type}</p>
                      <p className="text-[0.6875rem] text-fg-subtle">{formatShortDate(e.start)}</p>
                    </div>
                    <Badge tone="brand">Upcoming</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card aria-labelledby="alloc-h">
          <CardHeader id="alloc-h" title="AUM by Asset Class" description="Across your book of business" />
          <CardBody>
            <DonutChart title="AUM by asset class" centerLabel="Total AUM" data={allocation.map((a) => ({ label: a.assetClass, value: a.value }))} />
          </CardBody>
        </Card>

        <Card aria-labelledby="pipe-h" className="lg:col-span-2 2xl:col-span-1">
          <CardHeader id="pipe-h" title="Opportunities Pipeline" description="Open value by stage" action={<ButtonLink href="/opportunities" variant="ghost" size="sm">View all</ButtonLink>} />
          <CardBody>
            <Funnel title="Opportunities pipeline by stage" stages={funnel} />
          </CardBody>
        </Card>

        <Card aria-labelledby="activity-h">
          <CardHeader id="activity-h" title="Recent Client Activity" action={<ButtonLink href="/compliance" variant="ghost" size="sm">View all</ButtonLink>} />
          <CardBody>
            <ul className="flex flex-col gap-4">
              {activity.map((a) => {
                const meta = activityMeta[a.type];
                return (
                  <li key={a.id} className="flex items-start gap-3">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${meta.iconClass}`}>
                      <meta.icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{householdNames[a.householdId]}</p>
                      <p className="truncate text-xs text-fg-muted">
                        {a.title} · {a.subtitle}
                      </p>
                    </div>
                    <span className="shrink-0 text-[0.6875rem] text-fg-subtle">{formatAgo(a.at)}</span>
                  </li>
                );
              })}
            </ul>
          </CardBody>
        </Card>

        <Card aria-labelledby="drivers-h">
          <CardHeader id="drivers-h" title="Top Relationship Strength Drivers" description="Average client score, out of 5" action={<ButtonLink href="/insights" variant="ghost" size="sm">Details</ButtonLink>} />
          <CardBody>
            <ScoreBars items={drivers} />
          </CardBody>
        </Card>

        <Card aria-labelledby="tasks-h">
          <CardHeader id="tasks-h" title="Tasks & Reminders" description="Generated by your cadence engine" action={<ButtonLink href="/planning" variant="ghost" size="sm">All tasks</ButtonLink>} />
          <CardBody className="pt-1">
            <TaskList tasks={myTasks} householdNames={householdNames} />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
