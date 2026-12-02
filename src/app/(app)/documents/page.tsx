import type { Metadata } from "next";
import Link from "next/link";
import { FileSpreadsheet, FileText, FileType2, Upload } from "lucide-react";
import { getDocuments, getHouseholds } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { DocumentKind } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Documents" };

const kindStyle: Record<DocumentKind, { icon: typeof FileText; className: string }> = {
  PDF: { icon: FileText, className: "bg-danger-soft text-danger" },
  XLSX: { icon: FileSpreadsheet, className: "bg-success-soft text-success" },
  DOCX: { icon: FileType2, className: "bg-info-soft text-info" },
};

const formatSize = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);

export default async function DocumentsPage() {
  const [documents, households] = await Promise.all([getDocuments(), getHouseholds()]);
  const householdName = Object.fromEntries(households.map((h) => [h.id, h.name]));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Documents"
        description="Client documents across households. Every upload is versioned and retained per firm records policy."
        actions={
          <Button variant="primary" disabled title="Uploads arrive with the document service integration">
            <Upload aria-hidden />
            Upload
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <caption className="sr-only">Documents</caption>
            <thead className="border-b border-line bg-sunken/60 text-left text-[0.6875rem] uppercase tracking-wider text-fg-subtle">
              <tr className="[&>th]:px-5 [&>th]:py-3 [&>th]:font-medium">
                <th scope="col">Name</th>
                <th scope="col">Household</th>
                <th scope="col">Category</th>
                <th scope="col">Added</th>
                <th scope="col" className="text-right">Size</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((d) => {
                const k = kindStyle[d.kind];
                return (
                  <tr key={d.id} className="border-b border-line/70 last:border-0 hover:bg-sunken/60 [&>td]:px-5 [&>td]:py-3">
                    <td>
                      <div className="flex items-center gap-3">
                        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", k.className)}>
                          <k.icon className="size-4" aria-hidden />
                        </span>
                        <span>
                          <span className="block font-medium">{d.name}</span>
                          <span className="block text-xs text-fg-muted">{d.kind}</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <Link href={`/households/${d.householdId}`} className="hover:text-brand-strong">
                        {householdName[d.householdId]}
                      </Link>
                    </td>
                    <td>
                      <Badge tone={d.category === "Compliance" ? "danger" : d.category === "Onboarding" ? "info" : "neutral"}>{d.category}</Badge>
                    </td>
                    <td className="text-fg-muted">{formatDate(d.date)}</td>
                    <td className="tabular text-right text-fg-muted">{formatSize(d.sizeKb)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
