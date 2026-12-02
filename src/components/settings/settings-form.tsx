"use client";

import { useState } from "react";
import { CheckCircle2, Link2 } from "lucide-react";
import type { CurrentUser } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { Field, Input, Select } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description: string }) {
  return (
    <div className="flex items-start justify-between gap-6 py-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-fg-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-brand" : "bg-line-strong")}
      >
        <span aria-hidden className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]", checked ? "left-[1.375rem]" : "left-0.5")} />
      </button>
    </div>
  );
}

const INTEGRATIONS = [
  { name: "Schwab Advisor Services", kind: "Custodian", connected: true },
  { name: "Fidelity Institutional", kind: "Custodian", connected: true },
  { name: "Orion Portfolio Management", kind: "Portfolio system", connected: true },
  { name: "eMoney Advisor", kind: "Financial planning", connected: true },
  { name: "Microsoft 365", kind: "Email & calendar", connected: true },
  { name: "Smarsh Archiving", kind: "Compliance archive", connected: false },
];

export function SettingsForm({ user }: { user: CurrentUser }) {
  const { notify } = useToast();
  const [prefs, setPrefs] = useState({ reviews: true, compliance: true, pipeline: false, digest: true });
  const [connected, setConnected] = useState(() => Object.fromEntries(INTEGRATIONS.map((i) => [i.name, i.connected])));
  const [nameError, setNameError] = useState<string | undefined>();

  const saveProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    if (name.length < 2) {
      setNameError("Enter your full name.");
      return;
    }
    setNameError(undefined);
    notify("Profile saved");
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card aria-labelledby="profile-h">
        <CardHeader id="profile-h" title="Profile" description="Shown to clients in the portal and on shared documents." />
        <CardBody>
          <form noValidate onSubmit={saveProfile} className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <Avatar name={user.name} size="lg" />
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-xs text-fg-muted">{user.title}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="s-name" error={nameError}>
                <Input id="s-name" name="name" defaultValue={user.name} autoComplete="name" aria-invalid={nameError ? true : undefined} aria-describedby={nameError ? "s-name-error" : undefined} />
              </Field>
              <Field label="Title" htmlFor="s-title">
                <Input id="s-title" name="title" defaultValue={user.title} autoComplete="organization-title" />
              </Field>
              <Field label="Work email" htmlFor="s-email" hint="Managed by your firm’s identity provider.">
                <Input id="s-email" type="email" defaultValue={user.email} readOnly className="bg-sunken text-fg-muted" />
              </Field>
              <Field label="Time zone" htmlFor="s-tz">
                <Select id="s-tz" defaultValue="America/Phoenix">
                  <option value="America/Phoenix">Mountain (Phoenix)</option>
                  <option value="America/Chicago">Central (Chicago)</option>
                  <option value="America/New_York">Eastern (Boston)</option>
                  <option value="America/Los_Angeles">Pacific (Seattle)</option>
                </Select>
              </Field>
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="primary">
                Save profile
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card aria-labelledby="preferences-h" id="preferences">
        <CardHeader id="preferences-h" title="Notifications" description="Choose what the CRM alerts you about." />
        <CardBody className="divide-y divide-line/70 pt-1">
          <Switch label="Upcoming reviews" description="A reminder the day before every scheduled client review." checked={prefs.reviews} onChange={(v) => setPrefs((p) => ({ ...p, reviews: v }))} />
          <Switch label="Compliance flags" description="When an interaction is missing required documentation." checked={prefs.compliance} onChange={(v) => setPrefs((p) => ({ ...p, compliance: v }))} />
          <Switch label="Pipeline changes" description="When an opportunity you own changes stage." checked={prefs.pipeline} onChange={(v) => setPrefs((p) => ({ ...p, pipeline: v }))} />
          <Switch label="Daily digest email" description="Your prioritised task queue, every weekday at 7:30 AM." checked={prefs.digest} onChange={(v) => setPrefs((p) => ({ ...p, digest: v }))} />
        </CardBody>
      </Card>

      <Card aria-labelledby="integrations-h" className="xl:col-span-2">
        <CardHeader id="integrations-h" title="Connected Systems" description="Data from these systems appears in household profiles and pre-meeting briefings." />
        <CardBody>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {INTEGRATIONS.map((i) => {
              const on = connected[i.name];
              return (
                <li key={i.name} className="flex items-center gap-3 rounded-xl border border-line p-3">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", on ? "bg-success-soft text-success" : "bg-sunken text-fg-subtle")}>
                    {on ? <CheckCircle2 className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{i.name}</p>
                    <p className="text-[0.6875rem] text-fg-muted">{i.kind}</p>
                  </div>
                  {on ? (
                    <Badge tone="success">Connected</Badge>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => {
                        setConnected((c) => ({ ...c, [i.name]: true }));
                        notify(`${i.name} connected`, { body: "First sync will finish within the hour." });
                      }}
                    >
                      Connect
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
