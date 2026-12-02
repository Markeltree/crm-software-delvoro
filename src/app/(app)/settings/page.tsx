import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/api";
import { SettingsForm } from "@/components/settings/settings-form";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" description="Your profile, notifications and connected systems." />
      <SettingsForm user={user} />
    </div>
  );
}
