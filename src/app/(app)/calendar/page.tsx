import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Phone, Video } from "lucide-react";
import { getEvents, getHouseholds } from "@/lib/api";
import { REFERENCE_DATE } from "@/lib/mock-data";
import { daysFrom, formatTime } from "@/lib/format";
import type { Channel } from "@/lib/types";
import { QuickCreate } from "@/components/shared/quick-create";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Calendar" };

const channelIcon: Partial<Record<Channel, typeof Video>> = { Video, Phone, "In-Person": MapPin };

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default async function CalendarPage() {
  const [events, households] = await Promise.all([getEvents(), getHouseholds()]);

  // Two working weeks starting from Monday of the current week.
  const start = new Date(REFERENCE_DATE);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  }).filter((d) => d.getDay() !== 0 && d.getDay() !== 6);

  const byDay = new Map<string, typeof events>();
  for (const e of events) {
    const key = e.start.slice(0, 10);
    byDay.set(key, [...(byDay.get(key) ?? []), e]);
  }

  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(start);
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Calendar"
        description={`${monthLabel} · ${events.length} client meetings in the next two weeks`}
        actions={<QuickCreate label="Schedule Meeting" defaultKind="Meeting" lockKind households={households.map(({ id, name }) => ({ id, name }))} />}
      />

      {[0, 1].map((week) => (
        <section key={week} aria-label={week === 0 ? "This week" : "Next week"}>
          <h2 className="mb-3 text-sm font-semibold text-fg-muted">{week === 0 ? "This week" : "Next week"}</h2>
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {days.slice(week * 5, week * 5 + 5).map((d) => {
              const key = dayKey(d);
              const list = byDay.get(key) ?? [];
              const offset = daysFrom(`${key}T00:00:00`);
              const isToday = offset === 0;
              const isPast = offset < 0;
              return (
                <li key={key}>
                  <Card className={cn("flex h-full min-h-44 flex-col p-3", isToday && "border-brand ring-4 ring-brand/10", isPast && "opacity-60")}>
                    <p className="flex items-baseline gap-2 px-1">
                      <span className={cn("text-xs font-medium uppercase", isToday ? "text-brand" : "text-fg-subtle")}>{weekday.format(d)}</span>
                      <span className={cn("tabular text-lg font-semibold", isToday && "text-brand-strong")}>{d.getDate()}</span>
                      {isToday ? <span className="ml-auto rounded-md bg-brand px-1.5 py-0.5 text-[0.625rem] font-semibold text-white">Today</span> : null}
                    </p>
                    <ul className="mt-2 flex flex-col gap-2">
                      {list.map((e) => {
                        const Icon = channelIcon[e.location] ?? MapPin;
                        return (
                          <li key={e.id}>
                            <Link href={`/households/${e.householdId}`} className="block rounded-xl border-l-[3px] border-brand bg-brand-soft/60 px-2.5 py-2 transition-colors hover:bg-brand-soft">
                              <p className="tabular text-[0.6875rem] font-medium text-brand-strong">
                                {formatTime(e.start)} · {e.durationMin} min
                              </p>
                              <p className="truncate text-xs font-semibold">{e.title}</p>
                              <p className="flex items-center gap-1 truncate text-[0.6875rem] text-fg-muted">
                                <Icon className="size-3 shrink-0" aria-hidden />
                                {e.type}
                              </p>
                            </Link>
                          </li>
                        );
                      })}
                      {list.length === 0 ? <li className="px-1 text-[0.6875rem] text-fg-subtle">No meetings</li> : null}
                    </ul>
                  </Card>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
