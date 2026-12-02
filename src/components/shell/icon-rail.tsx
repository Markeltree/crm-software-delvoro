"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { isActive, settingsNav, toolNav, type NavItem } from "./nav";

function RailLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative grid size-10 place-items-center rounded-xl transition-colors",
        active ? "bg-panel text-brand shadow-card" : "text-fg-subtle hover:bg-panel/70 hover:text-fg",
      )}
    >
      <Icon className="size-[1.15rem]" aria-hidden />
      {/* Tooltip: visible on hover and keyboard focus. */}
      <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-md bg-fg px-2 py-1 text-xs font-medium text-white opacity-0 shadow-pop transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {item.label}
      </span>
    </Link>
  );
}

export function IconRail() {
  const pathname = usePathname();
  // Highlight only the first rail item matching the route (Home and Households share prefixes with the top nav).
  const activeHref = toolNav.find((i) => isActive(pathname, i.href))?.href;

  return (
    <nav aria-label="Tools" className="sticky top-20 hidden h-[calc(100dvh-6rem)] w-16 shrink-0 flex-col items-center justify-between py-2 md:flex">
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-panel/60 p-1.5 backdrop-blur">
        {toolNav.map((item) => (
          <RailLink key={item.label} item={item} active={item.href === activeHref} />
        ))}
      </div>
      <div className="rounded-2xl border border-line bg-panel/60 p-1.5 backdrop-blur">
        <RailLink item={settingsNav} active={isActive(pathname, settingsNav.href)} />
      </div>
    </nav>
  );
}
