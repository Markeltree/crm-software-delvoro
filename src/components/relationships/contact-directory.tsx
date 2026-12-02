"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Mail, Phone, SearchX } from "lucide-react";
import type { Contact, HouseholdTier } from "@/lib/types";
import { daysFrom } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { SearchInput, Select } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/misc";

export interface ContactRow extends Contact {
  householdName: string;
  advisorName: string;
  health: number;
  tier: HouseholdTier;
}

/** Firm standard: every relationship is touched at least every 60 days. */
const CONTACT_STANDARD_DAYS = 60;

type SortKey = "name" | "lastContact" | "householdName";

type SortState = { key: SortKey; dir: 1 | -1 };

function SortHeader({ k, sort, onSort, children }: { k: SortKey; sort: SortState; onSort: (fn: (s: SortState) => SortState) => void; children: React.ReactNode }) {
  const active = sort.key === k;
  return (
    <th scope="col" aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={() => onSort((s) => ({ key: k, dir: s.key === k ? ((s.dir * -1) as 1 | -1) : 1 }))} className="inline-flex items-center gap-1 uppercase hover:text-fg">
        {children}
        {active ? sort.dir === 1 ? <ArrowUp className="size-3" aria-hidden /> : <ArrowDown className="size-3" aria-hidden /> : null}
      </button>
    </th>
  );
}

export function ContactDirectory({ rows }: { rows: ContactRow[] }) {
  const [query, setQuery] = useState("");
  const [cadence, setCadence] = useState<"all" | "overdue" | "recent">("all");
  const [sort, setSort] = useState<SortState>({ key: "lastContact", dir: 1 });
  const deferred = useDeferredValue(query);

  const filtered = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    return rows
      .filter((r) => {
        const since = -daysFrom(r.lastContact);
        if (cadence === "overdue" && since <= CONTACT_STANDARD_DAYS) return false;
        if (cadence === "recent" && since > 14) return false;
        return !q || `${r.name} ${r.email} ${r.householdName} ${r.advisorName}`.toLowerCase().includes(q);
      })
      .sort((a, b) => a[sort.key].localeCompare(b[sort.key]) * sort.dir);
  }, [rows, deferred, cadence, sort]);

  const overdueCount = rows.filter((r) => -daysFrom(r.lastContact) > CONTACT_STANDARD_DAYS).length;


  return (
    <div className="flex flex-col gap-4">
      {overdueCount > 0 ? (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl border border-warning/20 bg-warning-soft px-4 py-3 text-sm text-warning">
          <span className="font-medium">{overdueCount} people haven’t been contacted in over {CONTACT_STANDARD_DAYS} days.</span>
          <button type="button" onClick={() => setCadence("overdue")} className="font-semibold underline underline-offset-2">
            Show them
          </button>
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line p-3 sm:flex-row">
          <SearchInput aria-label="Search people" placeholder="Search name, email, household or advisor" value={query} onChange={(e) => setQuery(e.target.value)} className="sm:w-96" />
          <Select aria-label="Contact cadence" value={cadence} onChange={(e) => setCadence(e.target.value as typeof cadence)} className="sm:ml-auto sm:w-56">
            <option value="all">Everyone</option>
            <option value="overdue">Overdue for contact (&gt;{CONTACT_STANDARD_DAYS} days)</option>
            <option value="recent">Contacted in last 14 days</option>
          </Select>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={<SearchX />} title="Nobody matches" body="Try another name or switch the cadence filter back to Everyone." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-sm">
              <caption className="sr-only">People across households</caption>
              <thead className="text-left text-[0.6875rem] tracking-wider text-fg-subtle">
                <tr className="border-b border-line [&>th]:px-4 [&>th]:py-3 [&>th]:font-medium">
                  <SortHeader sort={sort} onSort={setSort} k="name">Name</SortHeader>
                  <SortHeader sort={sort} onSort={setSort} k="householdName">Household</SortHeader>
                  <th scope="col" className="uppercase">Advisor</th>
                  <th scope="col" className="uppercase">Prefers</th>
                  <SortHeader sort={sort} onSort={setSort} k="lastContact">Last contact</SortHeader>
                  <th scope="col" className="text-right uppercase">
                    Reach out
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const since = -daysFrom(r.lastContact);
                  const overdue = since > CONTACT_STANDARD_DAYS;
                  return (
                    <tr key={r.id} className="border-b border-line/70 last:border-0 hover:bg-sunken/60 [&>td]:px-4 [&>td]:py-3">
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={r.name} size="sm" />
                          <span>
                            <span className="block font-medium">{r.name}</span>
                            <span className="block text-xs text-fg-muted">{r.role}</span>
                          </span>
                        </div>
                      </td>
                      <td>
                        <Link href={`/households/${r.householdId}`} className="font-medium hover:text-brand-strong">
                          {r.householdName}
                        </Link>
                        <span className="block text-xs text-fg-muted">{r.tier}</span>
                      </td>
                      <td className="text-fg-muted">{r.advisorName}</td>
                      <td>
                        <Badge>{r.preferredChannel}</Badge>
                      </td>
                      <td>
                        <span className={cn("tabular text-xs font-medium", overdue ? "text-danger" : since > 30 ? "text-warning" : "text-fg")}>{since === 0 ? "Today" : `${since} days ago`}</span>
                        {overdue ? <span className="block text-[0.6875rem] text-danger">Past firm standard</span> : null}
                      </td>
                      <td>
                        <div className="flex justify-end gap-1">
                          <a href={`mailto:${r.email}`} aria-label={`Email ${r.name}`} className="grid size-8 place-items-center rounded-lg text-fg-muted hover:bg-brand-soft hover:text-brand">
                            <Mail className="size-4" aria-hidden />
                          </a>
                          <a href={`tel:${r.phone.replace(/\D/g, "")}`} aria-label={`Call ${r.name}`} className="grid size-8 place-items-center rounded-lg text-fg-muted hover:bg-brand-soft hover:text-brand">
                            <Phone className="size-4" aria-hidden />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
