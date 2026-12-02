import type { Metadata } from "next";
import { getAdvisors, getHouseholds } from "@/lib/api";
import { HouseholdDirectory, type HouseholdRow } from "@/components/households/household-directory";
import { QuickCreate } from "@/components/shared/quick-create";
import { PageHeader } from "@/components/ui/misc";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = { title: "Households" };

export default async function HouseholdsPage() {
  const [households, advisors] = await Promise.all([getHouseholds(), getAdvisors()]);
  const advisorName = Object.fromEntries(advisors.map((a) => [a.id, a.name]));

  const rows: HouseholdRow[] = households.map((h) => ({
    id: h.id,
    name: h.name,
    primaryContact: h.primaryContact,
    location: h.location,
    advisor: advisorName[h.advisorId],
    tier: h.tier,
    status: h.status,
    health: h.health,
    aum: h.aum,
    aumChange: h.aumChange,
    aumHistory: h.aumHistory,
    members: h.members.length,
    entities: h.entities.length,
    nextReview: h.nextReview,
    lastContact: h.lastContact,
  }));

  const total = households.reduce((s, h) => s + h.aum, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Households"
        description={`${households.length} relationships · ${formatMoney(total)} under management in this view`}
        actions={<QuickCreate label="Add Note" defaultKind="Note" households={households.map(({ id, name }) => ({ id, name }))} />}
      />
      <HouseholdDirectory rows={rows} />
    </div>
  );
}
