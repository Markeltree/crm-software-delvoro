"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/components/ui/cn";

type Kind = "Task" | "Meeting" | "Note" | "Opportunity";
const KINDS: Kind[] = ["Task", "Meeting", "Note", "Opportunity"];

interface QuickCreateProps {
  households: { id: string; name: string }[];
  defaultKind?: Kind;
  defaultHouseholdId?: string;
  label?: string;
  /** Restrict the form to one record type (hides the type switcher). */
  lockKind?: boolean;
}

type Errors = Partial<Record<"title" | "household" | "date" | "value", string>>;

function validate(kind: Kind, data: FormData): Errors {
  const errors: Errors = {};
  const title = String(data.get("title") ?? "").trim();
  if (title.length < 3) errors.title = kind === "Note" ? "Write at least a few words." : "Give it a title of at least 3 characters.";
  if (!data.get("household")) errors.household = "Choose a household.";
  if ((kind === "Task" || kind === "Meeting") && !data.get("date")) errors.date = "Pick a date.";
  if (kind === "Opportunity") {
    const value = Number(data.get("value"));
    if (!Number.isFinite(value) || value <= 0) errors.value = "Enter an estimated value above zero.";
  }
  return errors;
}

/**
 * One dialog for the records advisors create most. Validation runs on submit and
 * errors are tied to fields with aria-describedby. With a backend, the submit
 * handler becomes a Server Action; the form markup stays the same.
 */
export function QuickCreate({ households, defaultKind = "Task", defaultHouseholdId, label = "Add New", lockKind = false }: QuickCreateProps) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>(defaultKind);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  const close = () => {
    setOpen(false);
    setErrors({});
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found = validate(kind, data);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 450));
    setSaving(false);
    const hh = households.find((h) => h.id === data.get("household"));
    notify(`${kind} created`, { body: `${String(data.get("title")).trim()}${hh ? ` · ${hh.name}` : ""}` });
    close();
  };

  const err = (name: keyof Errors) =>
    errors[name] ? { "aria-invalid": true as const, "aria-describedby": `qc-${name}-error` } : {};

  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        {label}
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title={lockKind ? `New ${kind.toLowerCase()}` : "Create"}
        description="Saved to the household record and the compliance log."
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button variant="primary" type="submit" form="quick-create" disabled={saving}>
              {saving ? "Saving…" : `Create ${kind.toLowerCase()}`}
            </Button>
          </>
        }
      >
        <form id="quick-create" noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          {lockKind ? null : (
            <div role="radiogroup" aria-label="Record type" className="grid grid-cols-4 gap-1 rounded-xl bg-sunken p-1">
              {KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={kind === k}
                  onClick={() => {
                    setKind(k);
                    setErrors({});
                  }}
                  className={cn("rounded-lg py-1.5 text-xs font-medium transition-colors", kind === k ? "bg-panel text-brand-strong shadow-card" : "text-fg-muted hover:text-fg")}
                >
                  {k}
                </button>
              ))}
            </div>
          )}

          <Field label={kind === "Note" ? "Note" : "Title"} htmlFor="qc-title" error={errors.title}>
            {kind === "Note" ? (
              <Textarea id="qc-title" name="title" placeholder="What did you discuss?" {...err("title")} />
            ) : (
              <Input id="qc-title" name="title" autoComplete="off" placeholder={kind === "Opportunity" ? "e.g. Private credit sleeve" : kind === "Meeting" ? "e.g. Q1 portfolio review" : "e.g. Send updated income plan"} {...err("title")} />
            )}
          </Field>

          <Field label="Household" htmlFor="qc-household" error={errors.household}>
            <Select id="qc-household" name="household" defaultValue={defaultHouseholdId ?? ""} {...err("household")}>
              <option value="" disabled>
                Select a household
              </option>
              {households.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </Select>
          </Field>

          {kind === "Task" || kind === "Meeting" ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label={kind === "Task" ? "Due date" : "Date"} htmlFor="qc-date" error={errors.date}>
                <Input id="qc-date" name="date" type="date" {...err("date")} />
              </Field>
              {kind === "Task" ? (
                <Field label="Priority" htmlFor="qc-priority">
                  <Select id="qc-priority" name="priority" defaultValue="Medium">
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </Select>
                </Field>
              ) : (
                <Field label="Channel" htmlFor="qc-channel">
                  <Select id="qc-channel" name="channel" defaultValue="In-Person">
                    <option>In-Person</option>
                    <option>Video</option>
                    <option>Phone</option>
                  </Select>
                </Field>
              )}
            </div>
          ) : null}

          {kind === "Opportunity" ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Estimated value (USD)" htmlFor="qc-value" error={errors.value}>
                <Input id="qc-value" name="value" type="number" inputMode="numeric" min={0} step={10000} placeholder="2500000" {...err("value")} />
              </Field>
              <Field label="Stage" htmlFor="qc-stage">
                <Select id="qc-stage" name="stage" defaultValue="Prospecting">
                  <option>Prospecting</option>
                  <option>Discovery</option>
                  <option>Proposal</option>
                </Select>
              </Field>
            </div>
          ) : null}
        </form>
      </Dialog>
    </>
  );
}
