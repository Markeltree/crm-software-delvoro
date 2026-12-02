import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  Clock,
  FileSpreadsheet,
  FileText,
  HeartPulse,
  Landmark,
  MapPin,
  UserRound,
  Building2,
  Home,
  HandHeart,
  ScrollText,
} from "lucide-react";
import { getActivities, getAdvisors, getDocuments, getEvents, getHousehold, getHouseholds, getTasks } from "@/lib/api";
import { formatDate, formatMoney, formatPercent, formatShortDate, healthLabel } from "@/lib/format";
import type { EntityType } from "@/lib/types";
import { DonutChart } from "@/components/charts/donut-chart";
import { Sparkline } from "@/components/charts/sparkline";
import { NotesPanel } from "@/components/households/notes-panel";
import { activityMeta, householdStatusMeta } from "@/components/shared/labels";
import { QuickCreate } from "@/components/shared/quick-create";
import { StatCard } from "@/components/shared/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { EmptyState, IconTile } from "@/components/ui/misc";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const households = await getHouseholds();
  return households.map((h) => ({ id: h.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const household = await getHousehold(id);
  return { title: household ? household.name : "Household not found" };
}

const entityIcon: Record<EntityType, typeof Landmark> = {
  "Revocable Trust": ScrollText,
  "Irrevocable Trust": ScrollText,
  "Holding Company": Building2,
  "Real Estate Entity": Home,
  "Private Foundation": HandHeart,
};

export default async function HouseholdPage({ params }: Props) {
  const { id } = await params;
  const household = await getHousehold(id);
  if (!household) notFound();

  const [activities, documents, events, tasks, advisors, households] = await Promise.all([
    getActivities(),
    getDocuments(household.id),
    getEvents(),
    getTasks(),
    getAdvisors(),
    getHouseholds(),
  ]);

  const advisor = advisors.find((a) => a.id === household.advisorId);
  const meetings = activities.filter((a) => a.householdId === household.id && (a.type === "Meeting" || a.type === "Call")).slice(0, 4);
  const status = householdStatusMeta[household.status];
  const health = healthLabel(household.health);
  const importantDates = [
    { label: "Next review meeting", date: household.nextReview, icon: CalendarDays },
    ...events.filter((e) => e.householdId === household.id && e.type !== "Discovery" && e.start !== household.nextReview).map((e) => ({ label: e.type, date: e.start, icon: CalendarDays })),
    ...tasks.filter((t) => t.householdId === household.id && !t.done).map((t) => ({ label: t.title, date: t.due, icon: Clock })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/households" className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-brand">
            <ChevronLeft className="size-3.5" aria-hidden />
            Households
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">Household Relationship Hub</h1>
          <p className="mt-1 text-sm text-fg-muted">Unified view of the {household.name} relationship and connected entities.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <QuickCreate label="Add Note" defaultKind="Note" defaultHouseholdId={household.id} households={households.map(({ id, name }) => ({ id, name }))} />
          <ButtonLink href="/reports">Briefing pack</ButtonLink>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1.7fr_1.2fr_1fr_1fr]">
        <Card className="flex items-center gap-5 p-5 md:col-span-2 xl:col-span-1">
          <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#a99cf7] to-brand text-3xl font-semibold text-white shadow-[0_10px_24px_-10px_rgb(122_104_238/0.8)]">
            {household.name[0]}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold">{household.name}</h2>
              <Badge tone="brand">{household.tier} Household</Badge>
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs text-fg-muted sm:grid-cols-2">
              <div className="flex items-center gap-1.5">
                <dt><UserRound className="size-3.5" aria-label="Primary contact" /></dt>
                <dd>{household.primaryContact}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt><MapPin className="size-3.5" aria-label="Location" /></dt>
                <dd>{household.location}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt><Clock className="size-3.5" aria-label="Client since" /></dt>
                <dd>Family since {household.clientSince}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt><CalendarDays className="size-3.5" aria-label="Next review" /></dt>
                <dd>Next review {formatShortDate(household.nextReview)}</dd>
              </div>
            </dl>
            {advisor ? <p className="mt-2 text-xs text-fg-subtle">Lead advisor: {advisor.name}</p> : null}
          </div>
        </Card>

        <StatCard
          label="Total Household AUM"
          value={formatMoney(household.aum)}
          visual={<Sparkline data={household.aumHistory} className="h-10 w-full" />}
          footer={
            <span className={cn("font-medium", household.aumChange < 0 ? "text-danger" : "text-success")}>
              {household.aumChange < 0 ? "↓" : "↑"} {formatPercent(Math.abs(household.aumChange))} <span className="font-normal text-fg-muted">vs last quarter</span>
            </span>
          }
        />
        <StatCard
          label="Connected Accounts"
          value={household.accounts}
          icon={<IconTile tone="blue"><Landmark /></IconTile>}
          footer={`Across ${household.custodians} custodian${household.custodians === 1 ? "" : "s"}`}
        />
        <StatCard
          label="Relationship Health"
          value={household.health.toFixed(1)}
          icon={<IconTile tone={health.tone === "success" ? "green" : "pink"}><HeartPulse /></IconTile>}
          footer={<span className={cn("font-medium", health.tone === "success" ? "text-success" : health.tone === "warning" ? "text-warning" : "text-danger")}>{health.label}</span>}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <Card aria-labelledby="members-h">
          <CardHeader id="members-h" title="Household Members" description={`${household.members.length} people`} />
          <CardBody>
            <ul className="flex flex-col gap-3">
              {household.members.map((m) => (
                <li key={m.id} className="flex items-center gap-3">
                  <Avatar name={m.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{m.name}</p>
                    <p className="truncate text-xs text-fg-muted">{m.detail}</p>
                  </div>
                  <Badge tone={m.relation === "Primary" ? "brand" : m.relation === "Spouse" ? "info" : "neutral"}>{m.relation}</Badge>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card aria-labelledby="assets-h">
          <CardHeader id="assets-h" title="Assets by Type" />
          <CardBody>
            <DonutChart title={`${household.name} assets by type`} centerLabel="Total AUM" data={household.assets.map((a) => ({ label: a.assetClass, value: a.value }))} />
          </CardBody>
        </Card>

        <Card aria-labelledby="entities-h" className="lg:col-span-2 2xl:col-span-1">
          <CardHeader id="entities-h" title="Trusts & Entities" description={`${household.entities.length} connected`} />
          <CardBody>
            {household.entities.length === 0 ? (
              <EmptyState className="py-6" icon={<ScrollText />} title="No entities yet" body="Trusts, holding companies and foundations linked to this household appear here." />
            ) : (
              <ul className="flex flex-col divide-y divide-line/70">
                {household.entities.map((e) => {
                  const Icon = entityIcon[e.type];
                  return (
                    <li key={e.id} className="flex items-center gap-3 py-2.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{e.name}</p>
                        <p className="text-[0.6875rem] text-fg-muted">{e.type}</p>
                      </div>
                      <p className="tabular text-sm font-semibold">{formatMoney(e.value)}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4">
        <Card aria-labelledby="meetings-h">
          <CardHeader id="meetings-h" title="Recent Meetings" action={<ButtonLink href="/calendar" variant="ghost" size="sm">Calendar</ButtonLink>} />
          <CardBody>
            {meetings.length === 0 ? (
              <p className="py-4 text-center text-xs text-fg-muted">No meetings or calls logged yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {meetings.map((m) => {
                  const meta = activityMeta[m.type];
                  return (
                    <li key={m.id} className="flex items-center gap-3 text-sm">
                      <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${meta.iconClass}`}>
                        <meta.icon className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{m.title}</span>
                      <span className="shrink-0 text-[0.6875rem] text-fg-muted">{formatShortDate(m.at)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card aria-labelledby="dates-h">
          <CardHeader id="dates-h" title="Important Dates" />
          <CardBody>
            <ul className="flex flex-col gap-3">
              {importantDates.map((d) => (
                <li key={`${d.label}-${d.date}`} className="flex items-center gap-3 text-sm">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-warning-soft text-warning">
                    <d.icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{d.label}</span>
                  <span className="shrink-0 text-[0.6875rem] text-fg-muted">{formatShortDate(d.date)}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <NotesPanel householdName={household.name} initialNotes={household.notes} />

        <Card aria-labelledby="docs-h">
          <CardHeader id="docs-h" title="Documents" action={<ButtonLink href="/documents" variant="ghost" size="sm">View all</ButtonLink>} />
          <CardBody>
            {documents.length === 0 ? (
              <p className="py-4 text-center text-xs text-fg-muted">No documents on file.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {documents.slice(0, 4).map((d) => {
                  const Icon = d.kind === "XLSX" ? FileSpreadsheet : FileText;
                  return (
                    <li key={d.id} className="flex items-center gap-3">
                      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", d.kind === "PDF" ? "bg-danger-soft text-danger" : d.kind === "XLSX" ? "bg-success-soft text-success" : "bg-info-soft text-info")}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{d.name}</p>
                        <p className="text-[0.6875rem] text-fg-muted">
                          {formatDate(d.date)} · {d.kind}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
