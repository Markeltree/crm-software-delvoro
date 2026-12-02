import type { Metadata } from "next";
import { getAdvisors, getHouseholds, getOpportunities } from "@/lib/api";
import { PipelineBoard } from "@/components/opportunities/pipeline-board";
import { QuickCreate } from "@/components/shared/quick-create";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Opportunities" };

export default async function OpportunitiesPage() {
  const [opportunities, advisors, households] = await Promise.all([getOpportunities(), getAdvisors(), getHouseholds()]);
  const advisorNames = Object.fromEntries(advisors.map((a) => [a.id, a.name]));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Opportunities"
        description="Business development pipeline across new relationships and existing households."
        actions={<QuickCreate label="New Opportunity" defaultKind="Opportunity" lockKind households={households.map(({ id, name }) => ({ id, name }))} />}
      />
      <PipelineBoard initial={opportunities} advisorNames={advisorNames} />
    </div>
  );
}
