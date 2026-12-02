import type { Metadata } from "next";
import { getAdvisors, getContacts, getHouseholds } from "@/lib/api";
import { ContactDirectory, type ContactRow } from "@/components/relationships/contact-directory";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Relationships" };

export default async function RelationshipsPage() {
  const [contacts, households, advisors] = await Promise.all([getContacts(), getHouseholds(), getAdvisors()]);
  const householdById = new Map(households.map((h) => [h.id, h]));
  const advisorName = Object.fromEntries(advisors.map((a) => [a.id, a.name]));

  const rows: ContactRow[] = contacts.map((c) => {
    const h = householdById.get(c.householdId)!;
    return { ...c, householdName: h.name, advisorName: advisorName[c.advisorId], health: h.health, tier: h.tier };
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Relationships" description="Every person across your households, with how and when you last connected." />
      <ContactDirectory rows={rows} />
    </div>
  );
}
