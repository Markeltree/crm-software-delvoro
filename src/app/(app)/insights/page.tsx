import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Building2, HeartPulse, Repeat, Target } from "lucide-react";
import { getAdvisorMetrics, getFirmAum, getHouseholds, getOfficeMetrics } from "@/lib/api";
import { daysFrom, formatMoney, formatNumber, formatPercent, healthLabel } from "@/lib/format";
import { AumTrend } from "@/components/insights/aum-trend";
import { StatCard } from "@/components/shared/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { Delta, IconTile, PageHeader, Progress } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Insights" };

export default async function InsightsPage() {
  const [officeMetrics, advisorMetrics, aum, households] = await Promise.all([getOfficeMetrics(), getAdvisorMetrics(), getFirmAum(), getHouseholds()]);

  const totalAum = officeMetrics.reduce((s, o) => s + o.aum, 0);
  const totalPipeline = officeMetrics.reduce((s, o) => s + o.pipeline, 0);
  const totalHouseholds = officeMetrics.reduce((s, o) => s + o.households, 0);
  const retention = officeMetrics.reduce((s, o) => s + o.retention * o.households, 0) / totalHouseholds;
  const health = officeMetrics.reduce((s, o) => s + o.health * o.households, 0) / totalHouseholds;
  const atRisk = households
    .filter((h) => h.status === "at-risk" || h.health < 3.6 || -daysFrom(h.lastContact) > 60)
    .sort((a, b) => a.health - b.health);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Leadership Insights" description="Pipeline, retention and relationship health across all five offices." />

      <section aria-label="Firm metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Firm AUM" value={formatMoney(totalAum)} icon={<IconTile><Building2 /></IconTile>} footer={<Delta value="15.5%" suffix="year to date" />} />
        <StatCard label="Open Pipeline" value={formatMoney(totalPipeline)} icon={<IconTile tone="pink"><Target /></IconTile>} footer={<Delta value="8.2%" suffix="vs last quarter" />} />
        <StatCard label="Client Retention" value={formatPercent(retention)} icon={<IconTile tone="green"><Repeat /></IconTile>} footer={`${formatNumber(totalHouseholds)} households, trailing 12 months`} />
        <StatCard
          label="Avg. Relationship Health"
          value={health.toFixed(2)}
          icon={<IconTile tone="amber"><HeartPulse /></IconTile>}
          footer={<span className="font-medium text-success">{healthLabel(health).label}</span>}
        />
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card aria-labelledby="aum-h">
          <CardHeader id="aum-h" title="Firm AUM" description="Month-end, 2026 (USD billions)" />
          <CardBody>
            <AumTrend data={aum} />
          </CardBody>
        </Card>

        <Card aria-labelledby="risk-h">
          <CardHeader id="risk-h" title="Retention Watchlist" description="Low health, at-risk status or no contact in 60+ days" action={<Badge tone="danger">{atRisk.length}</Badge>} />
          <CardBody>
            <ul className="flex flex-col divide-y divide-line/70">
              {atRisk.map((h) => {
                const since = -daysFrom(h.lastContact);
                return (
                  <li key={h.id}>
                    <Link href={`/households/${h.id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-sunken">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-danger-soft text-danger">
                        <AlertTriangle className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{h.name}</span>
                        <span className="block text-[0.6875rem] text-fg-muted">
                          Health {h.health.toFixed(1)} · last contact {since} days ago
                        </span>
                      </span>
                      <span className="tabular text-sm font-semibold">{formatMoney(h.aum)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardBody>
        </Card>
      </div>

      <Card aria-labelledby="offices-h" className="overflow-hidden">
        <CardHeader id="offices-h" title="Office Performance" description="Touchpoints are per household over the trailing 12 months" />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[52rem] text-sm">
            <caption className="sr-only">Office performance</caption>
            <thead className="border-y border-line bg-sunken/60 text-left text-[0.6875rem] uppercase tracking-wider text-fg-subtle">
              <tr className="[&>th]:px-5 [&>th]:py-3 [&>th]:font-medium">
                <th scope="col">Office</th>
                <th scope="col" className="text-right">Advisors</th>
                <th scope="col" className="text-right">Households</th>
                <th scope="col" className="text-right">AUM</th>
                <th scope="col" className="text-right">Pipeline</th>
                <th scope="col" className="w-48">Retention</th>
                <th scope="col" className="text-right">Touchpoints</th>
                <th scope="col" className="text-right">Health</th>
              </tr>
            </thead>
            <tbody>
              {officeMetrics.map((o) => {
                const h = healthLabel(o.health);
                return (
                  <tr key={o.office.id} className="border-b border-line/70 last:border-0 [&>td]:px-5 [&>td]:py-3.5">
                    <td>
                      <span className="block font-medium">{o.office.name}</span>
                      <span className="block text-xs text-fg-muted">{o.office.city}</span>
                    </td>
                    <td className="tabular text-right">{o.advisors}</td>
                    <td className="tabular text-right">{formatNumber(o.households)}</td>
                    <td className="tabular text-right font-medium">{formatMoney(o.aum)}</td>
                    <td className="tabular text-right">{formatMoney(o.pipeline)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Progress value={o.retention * 100 - 90} max={10} label={`${o.office.name} retention`} tone={o.retention >= 0.96 ? "success" : "warning"} />
                        <span className="tabular w-12 text-right text-xs font-medium">{formatPercent(o.retention)}</span>
                      </div>
                    </td>
                    <td className="tabular text-right">{o.touchpointsPerHousehold.toFixed(1)}</td>
                    <td className="text-right">
                      <Badge tone={h.tone}>{o.health.toFixed(1)}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-[0.6875rem] text-fg-subtle">Retention bar spans 90% – 100%.</p>
      </Card>

      <Card aria-labelledby="advisors-h" className="overflow-hidden">
        <CardHeader id="advisors-h" title="Advisor Leaderboard" description="Sorted by assets under management" />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[48rem] text-sm">
            <caption className="sr-only">Advisor leaderboard</caption>
            <thead className="border-y border-line bg-sunken/60 text-left text-[0.6875rem] uppercase tracking-wider text-fg-subtle">
              <tr className="[&>th]:px-5 [&>th]:py-3 [&>th]:font-medium">
                <th scope="col">#</th>
                <th scope="col">Advisor</th>
                <th scope="col" className="text-right">Households</th>
                <th scope="col" className="text-right">AUM</th>
                <th scope="col" className="text-right">Prospect conversion</th>
                <th scope="col" className="text-right">Overdue touchpoints</th>
                <th scope="col" className="text-right">Avg. health</th>
              </tr>
            </thead>
            <tbody>
              {advisorMetrics.map((a, i) => (
                <tr key={a.advisor.id} className="border-b border-line/70 last:border-0 [&>td]:px-5 [&>td]:py-3">
                  <td className="tabular text-fg-subtle">{i + 1}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <Avatar name={a.advisor.name} size="sm" />
                      <span>
                        <span className="block font-medium">{a.advisor.name}</span>
                        <span className="block text-xs text-fg-muted">{a.advisor.title}</span>
                      </span>
                    </div>
                  </td>
                  <td className="tabular text-right">{a.households}</td>
                  <td className="tabular text-right font-medium">{formatMoney(a.aum)}</td>
                  <td className="tabular text-right">{formatPercent(a.conversion, { digits: 0 })}</td>
                  <td className={cn("tabular text-right font-medium", a.overdueTouchpoints >= 3 ? "text-danger" : a.overdueTouchpoints > 0 ? "text-warning" : "text-success")}>{a.overdueTouchpoints}</td>
                  <td className="tabular text-right">{a.health.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
