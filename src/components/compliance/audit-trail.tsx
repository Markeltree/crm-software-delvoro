"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Download,
  Flag,
  SearchX,
  Users,
} from "lucide-react";
import type { Activity, ActivityStatus, ActivityType, ComplianceCheck } from "@/lib/types";
import { daysFrom, formatDate, formatNumber, formatTime } from "@/lib/format";
import { activityMeta, activityStatusTone } from "@/components/shared/labels";
import { StatCard } from "@/components/shared/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { Dialog } from "@/components/ui/dialog";
import { SearchInput, Select } from "@/components/ui/field";
import { EmptyState, IconTile, PageHeader, Progress } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";

export interface AuditRow extends Activity {
  clientName: string;
  householdName: string;
  advisorName: string;
  advisorTitle: string;
}

const TABS: { label: string; type?: ActivityType }[] = [
  { label: "All Activities" },
  { label: "Meetings", type: "Meeting" },
  { label: "Calls", type: "Call" },
  { label: "Emails", type: "Email" },
  { label: "Documents", type: "Document" },
  { label: "Suitability Reviews", type: "Suitability" },
  { label: "Disclosures", type: "Disclosure" },
  { label: "Approvals", type: "Approval" },
];

const RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "all", label: "All time" },
];

function CheckCell({ check, pending }: { check: ComplianceCheck; pending: number }) {
  if (check === "complete")
    return (
      <span className="flex items-start gap-2">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
        <span>
          <span className="block text-xs font-medium">Complete</span>
          <span className="block text-[0.6875rem] text-fg-muted">All requirements met</span>
        </span>
      </span>
    );
  const flagged = check === "flagged";
  return (
    <span className="flex items-start gap-2">
      {flagged ? <Flag className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />}
      <span>
        <span className="block text-xs font-medium">{flagged ? "Flagged" : "Missing Items"}</span>
        <span className="block text-[0.6875rem] text-fg-muted">
          {pending} item{pending === 1 ? "" : "s"} {flagged ? "need review" : "pending"}
        </span>
      </span>
    </span>
  );
}

function toCsv(rows: AuditRow[]) {
  const header = ["Activity", "Detail", "Type", "Household", "Client", "Advisor", "Date", "Channel", "Compliance check", "Status"];
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = rows.map((r) =>
    [r.title, r.subtitle, r.type, r.householdName, r.clientName, r.advisorName, new Date(r.at).toISOString(), r.channel, r.check, r.status].map(esc).join(","),
  );
  return [header.join(","), ...lines].join("\n");
}

export function AuditTrail({ rows, advisors }: { rows: AuditRow[]; advisors: string[] }) {
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const [advisor, setAdvisor] = useState("all");
  const [check, setCheck] = useState<"all" | ComplianceCheck>("all");
  const [status, setStatus] = useState<"all" | ActivityStatus>("all");
  const [range, setRange] = useState("30");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<AuditRow | null>(null);
  const deferredQuery = useDeferredValue(query);
  const { notify } = useToast();

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const type = TABS[tab].type;
    return rows.filter(
      (r) =>
        (!type || r.type === type) &&
        (advisor === "all" || r.advisorName === advisor) &&
        (check === "all" || r.check === check) &&
        (status === "all" || r.status === status) &&
        (range === "all" || daysFrom(r.at) >= -Number(range)) &&
        (!q || `${r.title} ${r.subtitle} ${r.clientName} ${r.householdName} ${r.advisorName}`.toLowerCase().includes(q)),
    );
  }, [rows, tab, advisor, check, status, range, deferredQuery]);

  const stats = useMemo(() => {
    const complete = rows.filter((r) => r.check === "complete").length;
    return {
      completeness: Math.round((complete / rows.length) * 100),
      total: rows.length,
      thisWeek: rows.filter((r) => daysFrom(r.at) >= -7).length,
      clients: new Set(rows.map((r) => r.householdId)).size,
      flags: rows.filter((r) => r.check === "flagged").length,
      overdue: rows.filter((r) => r.status === "Overdue" || r.check === "missing").length,
    };
  }, [rows]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);
  const allVisibleSelected = visible.length > 0 && visible.every((r) => selected.has(r.id));

  const resetPage = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };

  const exportCsv = () => {
    const source = selected.size ? filtered.filter((r) => selected.has(r.id)) : filtered;
    const blob = new Blob([toCsv(source)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `delvoro-audit-trail-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Export ready", { body: `${formatNumber(source.length)} activities exported to CSV` });
  };

  const toggleAll = () =>
    setSelected((s) => {
      const next = new Set(s);
      visible.forEach((r) => (allVisibleSelected ? next.delete(r.id) : next.add(r.id)));
      return next;
    });

  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - current) <= 1);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Compliance Audit Trail"
        description="Complete view of advisor-client interactions and compliance activities."
        actions={
          <Button variant="primary" onClick={exportCsv}>
            <Download aria-hidden />
            {selected.size ? `Export ${selected.size} selected` : "Export Report"}
          </Button>
        }
      />

      <div role="group" aria-label="Filter by activity type" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {TABS.map((t, i) => (
          <button
            key={t.label}
            type="button"
            aria-pressed={tab === i}
            onClick={() => resetPage(setTab)(i)}
            className={cn(
              "whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors",
              tab === i ? "border-brand bg-brand text-white shadow-[0_6px_16px_-8px_rgb(122_104_238/0.8)]" : "border-line bg-panel text-fg-muted hover:border-line-strong hover:text-fg",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section aria-label="Compliance metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <StatCard
          label="Audit Completeness"
          value={
            <span className="flex items-baseline gap-2">
              {stats.completeness}%<span className="text-xs font-medium text-success">{stats.completeness >= 90 ? "Excellent" : "On track"}</span>
            </span>
          }
          visual={<Progress value={stats.completeness} label="Audit completeness" tone="success" />}
          footer="+5% vs last 30 days"
        />
        <StatCard label="Total Activities" value={formatNumber(stats.total)} icon={<IconTile><ClipboardCheck /></IconTile>} footer={`+${stats.thisWeek} this week`} />
        <StatCard label="Households Reviewed" value={stats.clients} icon={<IconTile><Users /></IconTile>} footer="In the current period" />
        <StatCard label="Compliance Flags" value={stats.flags} icon={<IconTile tone="pink"><Flag /></IconTile>} footer={<span className="font-medium text-danger">Requires review</span>} />
        <StatCard label="Open Items" value={stats.overdue} icon={<IconTile tone="blue"><Clock /></IconTile>} footer="Missing documentation or overdue" />
      </section>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line p-3 lg:flex-row lg:items-center">
          <SearchInput aria-label="Search activities" placeholder="Search activities, clients or advisors…" value={query} onChange={(e) => resetPage(setQuery)(e.target.value)} className="lg:w-80" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:ml-auto lg:flex">
            <Select aria-label="Advisor" value={advisor} onChange={(e) => resetPage(setAdvisor)(e.target.value)} className="lg:w-44">
              <option value="all">All advisors</option>
              {advisors.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </Select>
            <Select aria-label="Compliance check" value={check} onChange={(e) => resetPage(setCheck)(e.target.value as typeof check)} className="lg:w-40">
              <option value="all">All checks</option>
              <option value="complete">Complete</option>
              <option value="missing">Missing items</option>
              <option value="flagged">Flagged</option>
            </Select>
            <Select aria-label="Status" value={status} onChange={(e) => resetPage(setStatus)(e.target.value as typeof status)} className="lg:w-36">
              <option value="all">All statuses</option>
              <option>Completed</option>
              <option>In Progress</option>
              <option>Overdue</option>
            </Select>
            <Select aria-label="Date range" value={range} onChange={(e) => resetPage(setRange)(e.target.value)} className="lg:w-36">
              {RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState icon={<SearchX />} title="No activities match these filters" body="Widen the date range or clear a filter to see more of the audit trail." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[68rem] text-sm">
              <caption className="sr-only">Compliance activities, page {current} of {pages}</caption>
              <thead className="text-left text-[0.6875rem] uppercase tracking-wider text-fg-subtle">
                <tr className="border-b border-line [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium">
                  <th scope="col" className="w-10 !pl-4">
                    <input type="checkbox" aria-label="Select all rows on this page" checked={allVisibleSelected} onChange={toggleAll} className="size-4 accent-brand" />
                  </th>
                  <th scope="col">Activity</th>
                  <th scope="col">Client</th>
                  <th scope="col">Advisor</th>
                  <th scope="col">Type</th>
                  <th scope="col">Date & Time</th>
                  <th scope="col">Channel</th>
                  <th scope="col">Compliance Check</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="!pr-4 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const meta = activityMeta[r.type];
                  const isSelected = selected.has(r.id);
                  return (
                    <tr key={r.id} aria-selected={isSelected} className={cn("border-b border-line/70 transition-colors last:border-0 [&>td]:px-3 [&>td]:py-3", isSelected ? "bg-brand-soft/50" : "hover:bg-sunken/70")}>
                      <td className="!pl-4">
                        <input
                          type="checkbox"
                          aria-label={`Select ${r.title} for ${r.clientName}`}
                          checked={isSelected}
                          onChange={() =>
                            setSelected((s) => {
                              const next = new Set(s);
                              if (next.has(r.id)) next.delete(r.id);
                              else next.add(r.id);
                              return next;
                            })
                          }
                          className="size-4 accent-brand"
                        />
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${meta.iconClass}`}>
                            <meta.icon className="size-4" aria-hidden />
                          </span>
                          <span>
                            <span className="block text-xs font-medium">{r.title}</span>
                            <span className="block text-[0.6875rem] text-fg-muted">{r.subtitle}</span>
                          </span>
                        </div>
                      </td>
                      <td>
                        <Link href={`/households/${r.householdId}`} className="block text-xs font-medium hover:text-brand-strong">
                          {r.clientName}
                        </Link>
                        <span className="block text-[0.6875rem] text-fg-muted">{r.householdName}</span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Avatar name={r.advisorName} size="xs" />
                          <span>
                            <span className="block text-xs font-medium">{r.advisorName}</span>
                            <span className="block text-[0.6875rem] text-fg-muted">{r.advisorTitle}</span>
                          </span>
                        </div>
                      </td>
                      <td>
                        <Badge tone={meta.tone}>{r.type}</Badge>
                      </td>
                      <td className="tabular whitespace-nowrap text-xs">
                        {formatDate(r.at)}
                        <span className="block text-[0.6875rem] text-fg-muted">{formatTime(r.at)}</span>
                      </td>
                      <td className="text-xs text-fg-muted">{r.channel}</td>
                      <td>
                        <CheckCell check={r.check} pending={r.pendingItems} />
                      </td>
                      <td>
                        <Badge tone={activityStatusTone[r.status]}>{r.status}</Badge>
                      </td>
                      <td className="!pr-4 text-right">
                        <Button size="sm" variant="ghost" onClick={() => setDetail(r)} aria-label={`View details of ${r.title} for ${r.clientName}`}>
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-fg-muted sm:flex-row">
          <p aria-live="polite">
            Showing {filtered.length ? (current - 1) * pageSize + 1 : 0} to {Math.min(current * pageSize, filtered.length)} of {formatNumber(filtered.length)} results
          </p>
          <div className="flex items-center gap-1">
            <Button size="icon" variant="ghost" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)} className="size-8">
              <ChevronLeft />
            </Button>
            {pageNumbers.map((n, i) => (
              <span key={n} className="flex items-center">
                {i > 0 && n - pageNumbers[i - 1] > 1 ? <span className="px-1" aria-hidden>…</span> : null}
                <button
                  type="button"
                  aria-current={n === current ? "page" : undefined}
                  aria-label={`Page ${n}`}
                  onClick={() => setPage(n)}
                  className={cn("tabular grid size-8 place-items-center rounded-lg font-medium", n === current ? "bg-brand text-white" : "hover:bg-sunken hover:text-fg")}
                >
                  {n}
                </button>
              </span>
            ))}
            <Button size="icon" variant="ghost" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)} className="size-8">
              <ChevronRight />
            </Button>
          </div>
          <label className="flex items-center gap-2">
            Show
            <Select value={String(pageSize)} onChange={(e) => resetPage(setPageSize)(Number(e.target.value))} className="w-20 [&_select]:h-8">
              {[10, 25, 50].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </Select>
            per page
          </label>
        </nav>
      </Card>

      <Dialog open={detail !== null} onClose={() => setDetail(null)} variant="side" title={detail?.title ?? ""} description={detail ? `${detail.subtitle} · ${detail.householdName}` : undefined}>
        {detail ? (
          <div className="flex flex-col gap-5 text-sm">
            <div className="flex flex-wrap gap-2">
              <Badge tone={activityMeta[detail.type].tone}>{detail.type}</Badge>
              <Badge tone={activityStatusTone[detail.status]}>{detail.status}</Badge>
            </div>
            <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-sunken/60 p-4 text-xs">
              {[
                ["Client", detail.clientName],
                ["Household", detail.householdName],
                ["Advisor", `${detail.advisorName}, ${detail.advisorTitle}`],
                ["Channel", detail.channel],
                ["Date", formatDate(detail.at)],
                ["Time", formatTime(detail.at)],
                ["Record ID", detail.id.toUpperCase()],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-fg-subtle">{k}</dt>
                  <dd className="mt-0.5 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-subtle">Compliance check</h3>
              <CheckCell check={detail.check} pending={detail.pendingItems} />
              <ul className="mt-3 flex flex-col gap-2 text-xs">
                {["Participants recorded", "Topics covered logged", "Suitability considered", "Disclosures delivered", "Supervisor review"].map((item, i) => {
                  const ok = detail.check === "complete" || i < 5 - detail.pendingItems;
                  return (
                    <li key={item} className="flex items-center gap-2">
                      {ok ? <CheckCircle2 className="size-4 text-success" aria-hidden /> : <AlertTriangle className="size-4 text-warning" aria-hidden />}
                      <span className={ok ? "" : "font-medium"}>{item}</span>
                      <span className="sr-only">{ok ? "done" : "pending"}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="flex gap-2">
              <Button
                variant="primary"
                className="flex-1"
                onClick={() => {
                  notify(detail.check === "complete" ? "Marked as reviewed" : "Reminder sent", { body: `${detail.title} · ${detail.clientName}` });
                  setDetail(null);
                }}
              >
                {detail.check === "complete" ? "Mark reviewed" : "Request missing items"}
              </Button>
              <Link href={`/households/${detail.householdId}`} className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-sm font-medium hover:bg-sunken">
                Open household
              </Link>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
