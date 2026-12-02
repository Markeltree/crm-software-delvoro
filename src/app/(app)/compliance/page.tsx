import type { Metadata } from "next";
import { getActivities, getAdvisors, getHouseholds } from "@/lib/api";
import { AuditTrail, type AuditRow } from "@/components/compliance/audit-trail";

export const metadata: Metadata = { title: "Compliance Audit Trail" };

export default async function CompliancePage() {
  const [activities, advisors, households] = await Promise.all([getActivities(), getAdvisors(), getHouseholds()]);
  const advisorById = new Map(advisors.map((a) => [a.id, a]));
  const householdById = new Map(households.map((h) => [h.id, h]));

  const rows: AuditRow[] = activities.map((a) => {
    const advisor = advisorById.get(a.advisorId)!;
    const household = householdById.get(a.householdId)!;
    return {
      ...a,
      clientName: household.primaryContact,
      householdName: household.name,
      advisorName: advisor.name,
      advisorTitle: advisor.title,
    };
  });

  return <AuditTrail rows={rows} advisors={advisors.map((a) => a.name)} />;
}
