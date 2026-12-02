import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";

interface StatCardProps {
  label: string;
  value: ReactNode;
  footer?: ReactNode;
  icon?: ReactNode;
  /** Optional visual (sparkline, meter) rendered under or beside the value. */
  visual?: ReactNode;
  className?: string;
}

export function StatCard({ label, value, footer, icon, visual, className }: StatCardProps) {
  return (
    <Card className={cn("flex flex-col justify-between gap-3 p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-fg-muted">{label}</p>
          <p className="tabular mt-2 text-[1.75rem] font-semibold leading-none tracking-tight">{value}</p>
        </div>
        {icon}
      </div>
      {visual}
      {footer ? <div className="text-xs text-fg-muted">{footer}</div> : null}
    </Card>
  );
}
