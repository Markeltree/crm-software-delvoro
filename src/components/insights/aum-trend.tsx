"use client";

import { LineChart } from "@/components/charts/line-chart";

// Wrapper exists so the formatter (a function) is created on the client; functions
// cannot be passed from a Server Component as props.
export function AumTrend({ data }: { data: { label: string; value: number }[] }) {
  return <LineChart title="Firm AUM by month, 2026" data={data} format={(v) => `$${v.toFixed(1)}B`} />;
}
