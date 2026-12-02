import type { Metadata } from "next";
import { getReports } from "@/lib/api";
import { ReportLibrary } from "@/components/reports/report-library";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage() {
  const reports = await getReports();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Reports" description="Scheduled and on-demand reports for advisors, branch managers and compliance." />
      <ReportLibrary reports={reports} />
    </div>
  );
}
