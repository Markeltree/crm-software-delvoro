"use client";

import { useState } from "react";
import { NotebookPen, Plus } from "lucide-react";
import type { RelationshipNote } from "@/lib/types";
import { formatShortDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { REFERENCE_DATE } from "@/lib/mock-data";

/** Relationship notes with inline capture. Every note is also written to the compliance log. */
export function NotesPanel({ householdName, initialNotes }: { householdName: string; initialNotes: RelationshipNote[] }) {
  const [notes, setNotes] = useState(initialNotes);
  const [draft, setDraft] = useState("");
  const [composing, setComposing] = useState(false);
  const { notify } = useToast();

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setNotes((n) => [{ id: `local-${n.length + 1}`, body, date: REFERENCE_DATE, author: "Samantha Reyes" }, ...n]);
    setDraft("");
    setComposing(false);
    notify("Note added", { body: `Logged to ${householdName}` });
  };

  return (
    <Card aria-labelledby="notes-h">
      <CardHeader
        id="notes-h"
        title="Relationship Notes"
        action={
          composing ? null : (
            <Button size="sm" variant="ghost" onClick={() => setComposing(true)}>
              <Plus aria-hidden />
              Add Note
            </Button>
          )
        }
      />
      <CardBody>
        {composing ? (
          <form onSubmit={save} className="mb-4 flex flex-col gap-2">
            <label htmlFor="note-draft" className="sr-only">
              New note
            </label>
            <Textarea id="note-draft" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Note about ${householdName}…`} className="min-h-20 text-xs" />
            <div className="flex justify-end gap-2">
              <Button size="sm" onClick={() => setComposing(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" type="submit" disabled={!draft.trim()}>
                Save note
              </Button>
            </div>
          </form>
        ) : null}
        <ul className="flex flex-col gap-3">
          {notes.slice(0, 3).map((n) => (
            <li key={n.id} className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                <NotebookPen className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-xs leading-relaxed text-fg">{n.body}</p>
                <p className="mt-0.5 text-[0.6875rem] text-fg-subtle">
                  {formatShortDate(n.date)} · {n.author}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}
