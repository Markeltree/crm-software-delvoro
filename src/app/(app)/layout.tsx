import type { ReactNode } from "react";
import { IconRail } from "@/components/shell/icon-rail";
import { Topbar } from "@/components/shell/topbar";
import type { SearchEntry } from "@/components/shell/command-palette";
import { ToastProvider } from "@/components/ui/toast";
import { getContacts, getCurrentUser, getHouseholds, getNotifications } from "@/lib/api";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const [user, notifications, households, contacts] = await Promise.all([getCurrentUser(), getNotifications(), getHouseholds(), getContacts()]);

  // Only the fields the search needs cross the server/client boundary.
  const searchIndex: SearchEntry[] = [
    ...households.map((h) => ({ id: h.id, label: h.name, sublabel: `${h.primaryContact} · ${h.location}`, href: `/households/${h.id}`, group: "Households" as const })),
    ...contacts.map((c) => ({
      id: c.id,
      label: c.name,
      sublabel: `${c.role} · ${households.find((h) => h.id === c.householdId)?.name ?? ""}`,
      href: `/households/${c.householdId}`,
      group: "People" as const,
    })),
  ];

  return (
    <ToastProvider>
      <a href="#main" className="sr-only z-50 rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Topbar user={user} notifications={notifications} searchIndex={searchIndex} />
      <div className="mx-auto flex w-full max-w-[1600px] gap-2 px-2 md:px-4">
        <IconRail />
        <main id="main" className="min-w-0 flex-1 px-2 pb-12 pt-6 md:px-4 md:pt-8">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
