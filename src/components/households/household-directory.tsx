"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { LayoutGrid, List, MapPin, SearchX } from "lucide-react";
import type { HouseholdStatus, HouseholdTier } from "@/lib/types";
import { daysFrom, formatMoney, formatPercent, formatRelativeDay, healthLabel } from "@/lib/format";
import { Sparkline } from "@/components/charts/sparkline";
import { householdStatusMeta } from "@/components/shared/labels";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { SearchInput, Select } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/misc";

export interface HouseholdRow {
  id: string;
  name: string;
  primaryContact: string;
  location: string;
  advisor: string;
  tier: HouseholdTier;
  status: HouseholdStatus;
  health: number;
  aum: number;
  aumChange: number;
  aumHistory: number[];
  members: number;
  entities: number;
  nextReview: string;
  lastContact: string;
}

type SortKey = "aum" | "health" | "nextReview" | "name";

export function HouseholdDirectory({ rows }: { rows: HouseholdRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | HouseholdStatus>("all");
  const [tier, setTier] = useState<"all" | HouseholdTier>("all");
  const [sort, setSort] = useState<SortKey>("aum");
  const [view, setView] = useState<"grid" | "list">("grid");
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (status === "all" || r.status === status) &&
        (tier === "all" || r.tier === tier) &&
        (!q || `${r.name} ${r.primaryContact} ${r.location} ${r.advisor}`.toLowerCase().includes(q)),
    );
    const sorters: Record<SortKey, (a: HouseholdRow, b: HouseholdRow) => number> = {
      aum: (a, b) => b.aum - a.aum,
      health: (a, b) => a.health - b.health,
      nextReview: (a, b) => a.nextReview.localeCompare(b.nextReview),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...list].sort(sorters[sort]);
  }, [rows, deferredQuery, status, tier, sort]);

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <SearchInput
          aria-label="Search households"
          placeholder="Search by household, contact, city or advisor"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="lg:w-96"
        />
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-1 sm:flex-wrap sm:items-center">
          <Select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-40">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="at-risk">At risk</option>
            <option value="onboarding">Onboarding</option>
          </Select>
          <Select aria-label="Filter by tier" value={tier} onChange={(e) => setTier(e.target.value as typeof tier)} className="sm:w-36">
            <option value="all">All tiers</option>
            <option>Platinum</option>
            <option>Gold</option>
            <option>Silver</option>
          </Select>
          <Select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="col-span-2 sm:w-48">
            <option value="aum">Sort: Largest AUM</option>
            <option value="health">Sort: Lowest health</option>
            <option value="nextReview">Sort: Next review</option>
            <option value="name">Sort: Name A–Z</option>
          </Select>
        </div>
        <div role="group" aria-label="Layout" className="flex shrink-0 gap-1 self-end rounded-xl bg-sunken p-1 lg:self-auto">
          {(["grid", "list"] as const).map((v) => {
            const Icon = v === "grid" ? LayoutGrid : List;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                aria-label={v === "grid" ? "Card view" : "Table view"}
                onClick={() => setView(v)}
                className={cn("grid size-8 place-items-center rounded-lg", view === v ? "bg-panel text-brand shadow-card" : "text-fg-subtle hover:text-fg")}
              >
                <Icon className="size-4" aria-hidden />
              </button>
            );
          })}
        </div>
      </Card>

      <p className="text-xs text-fg-muted" aria-live="polite">
        Showing {filtered.length} of {rows.length} households
      </p>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<SearchX />} title="No households match" body="Try a different search term or clear the filters." />
        </Card>
      ) : view === "grid" ? (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filtered.map((r) => (
            <li key={r.id}>
              <HouseholdCard row={r} />
            </li>
          ))}
        </ul>
      ) : (
        <HouseholdTable rows={filtered} />
      )}
    </div>
  );
}

function HouseholdCard({ row: r }: { row: HouseholdRow }) {
  const status = householdStatusMeta[r.status];
  const health = healthLabel(r.health);
  const reviewIn = daysFrom(r.nextReview);
  return (
    <Link href={`/households/${r.id}`} className="group block h-full rounded-2xl">
      <Card className="flex h-full flex-col gap-4 p-5 transition-[border-color,box-shadow] group-hover:border-brand-line group-hover:shadow-pop">
        <div className="flex items-start gap-3">
          <Avatar name={r.name} size="md" className="rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold group-hover:text-brand-strong">{r.name}</p>
            <p className="truncate text-xs text-fg-muted">{r.primaryContact}</p>
          </div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[0.6875rem] text-fg-muted">Total AUM</p>
            <p className="tabular text-xl font-semibold tracking-tight">{formatMoney(r.aum)}</p>
            <p className={cn("text-[0.6875rem] font-medium", r.aumChange < 0 ? "text-danger" : "text-success")}>{formatPercent(r.aumChange, { signed: true })} QoQ</p>
          </div>
          <Sparkline data={r.aumHistory} className="h-10 w-28" />
        </div>
        <dl className="grid grid-cols-3 gap-2 border-t border-line pt-3 text-[0.6875rem]">
          <div>
            <dt className="text-fg-subtle">Health</dt>
            <dd className={cn("font-medium", health.tone === "danger" ? "text-danger" : health.tone === "warning" ? "text-warning" : "text-fg")}>{r.health.toFixed(1)} · {health.label}</dd>
          </div>
          <div>
            <dt className="text-fg-subtle">Next review</dt>
            <dd className={cn("font-medium", reviewIn <= 2 && "text-brand-strong")}>{formatRelativeDay(r.nextReview)}</dd>
          </div>
          <div>
            <dt className="text-fg-subtle">Advisor</dt>
            <dd className="truncate font-medium">{r.advisor}</dd>
          </div>
        </dl>
        <p className="mt-auto flex items-center gap-1 text-[0.6875rem] text-fg-subtle">
          <MapPin className="size-3" aria-hidden />
          {r.location} · {r.tier} · {r.members} members · {r.entities} entities
        </p>
      </Card>
    </Link>
  );
}

function HouseholdTable({ rows }: { rows: HouseholdRow[] }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[56rem] text-sm">
          <caption className="sr-only">Households</caption>
          <thead className="border-b border-line bg-sunken/60 text-left text-[0.6875rem] font-medium uppercase tracking-wider text-fg-subtle">
            <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:font-medium">
              <th scope="col">Household</th>
              <th scope="col">Advisor</th>
              <th scope="col">Tier</th>
              <th scope="col" className="text-right">AUM</th>
              <th scope="col" className="text-right">QoQ</th>
              <th scope="col">Health</th>
              <th scope="col">Next review</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const status = householdStatusMeta[r.status];
              return (
                <tr key={r.id} className="border-b border-line/70 transition-colors last:border-0 hover:bg-sunken/60 [&>td]:px-4 [&>td]:py-3">
                  <td>
                    <Link href={`/households/${r.id}`} className="flex items-center gap-3 font-medium hover:text-brand-strong">
                      <Avatar name={r.name} size="sm" className="rounded-lg" />
                      <span>
                        {r.name}
                        <span className="block text-xs font-normal text-fg-muted">{r.primaryContact}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="text-fg-muted">{r.advisor}</td>
                  <td className="text-fg-muted">{r.tier}</td>
                  <td className="tabular text-right font-medium">{formatMoney(r.aum)}</td>
                  <td className={cn("tabular text-right text-xs font-medium", r.aumChange < 0 ? "text-danger" : "text-success")}>{formatPercent(r.aumChange, { signed: true })}</td>
                  <td className="tabular">{r.health.toFixed(1)}</td>
                  <td className="text-fg-muted">{formatRelativeDay(r.nextReview)}</td>
                  <td>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
