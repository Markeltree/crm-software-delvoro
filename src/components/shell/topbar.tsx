"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, CalendarClock, LogOut, Mail, Menu, Search, ShieldAlert, Target, UserRound, Settings, RefreshCw } from "lucide-react";
import type { CurrentUser, Notification } from "@/lib/types";
import { formatAgo } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { Dialog } from "@/components/ui/dialog";
import { Popover } from "@/components/ui/popover";
import { CommandPalette, type SearchEntry } from "./command-palette";
import { Logo } from "./logo";
import { isActive, primaryNav, settingsNav, toolNav } from "./nav";

const notificationIcon = {
  review: CalendarClock,
  compliance: ShieldAlert,
  pipeline: Target,
  system: RefreshCw,
};

const iconButton =
  "relative grid size-10 place-items-center rounded-full border border-line bg-panel text-fg-muted transition-colors hover:border-line-strong hover:text-fg [&_svg]:size-[1.05rem]";

interface TopbarProps {
  user: CurrentUser;
  notifications: Notification[];
  searchIndex: SearchEntry[];
}

export function Topbar({ user, notifications: initial, searchIndex }: TopbarProps) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState(initial);
  const unread = notifications.filter((n) => !n.read).length;

  // Close the mobile drawer whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setDrawerOpen(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-canvas/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-4 px-4 md:px-6">
        <button type="button" className={cn(iconButton, "md:hidden")} aria-label="Open navigation" onClick={() => setDrawerOpen(true)}>
          <Menu />
        </button>
        <Logo />

        <nav aria-label="Primary" className="mx-auto hidden min-w-0 items-center gap-0.5 xl:flex">
          {primaryNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-lg px-3 py-2 text-[0.8125rem] font-medium transition-colors",
                  active ? "text-brand-strong" : "text-fg-muted hover:text-fg",
                )}
              >
                {item.label}
                {active ? <span aria-hidden className="absolute inset-x-3 -bottom-[0.6rem] h-0.5 rounded-full bg-brand" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden h-10 items-center gap-2 rounded-full border border-line bg-panel pl-3 pr-2 text-sm text-fg-subtle transition-colors hover:border-line-strong sm:flex"
          >
            <Search className="size-4" aria-hidden />
            <span className="w-28 text-left lg:w-36">Search…</span>
            <kbd className="rounded-md border border-line bg-sunken px-1.5 py-0.5 font-mono text-[0.625rem] text-fg-muted">Ctrl K</kbd>
          </button>
          <button type="button" className={cn(iconButton, "sm:hidden")} aria-label="Search" onClick={() => setPaletteOpen(true)}>
            <Search />
          </button>

          <Link href="/relationships" className={cn(iconButton, "hidden sm:grid")} aria-label="Messages, 2 unread">
            <Mail />
            <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-danger ring-2 ring-panel" />
          </Link>

          <Popover
            label="Notifications"
            className="w-[min(23rem,calc(100vw-2rem))]"
            trigger={(props) => (
              <button type="button" className={iconButton} aria-label={`Notifications, ${unread} unread`} {...props}>
                <Bell />
                {unread ? <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-danger ring-2 ring-panel" /> : null}
              </button>
            )}
          >
            {() => (
              <div>
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="text-sm font-semibold">Notifications</p>
                  <button
                    type="button"
                    className="text-xs font-medium text-brand hover:text-brand-strong disabled:text-fg-subtle"
                    disabled={!unread}
                    onClick={() => setNotifications((list) => list.map((n) => ({ ...n, read: true })))}
                  >
                    Mark all read
                  </button>
                </div>
                <ul className="max-h-80 overflow-y-auto p-1.5">
                  {notifications.map((n) => {
                    const Icon = notificationIcon[n.kind];
                    return (
                      <li key={n.id} className="flex gap-3 rounded-xl px-2.5 py-2.5 hover:bg-sunken">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-2 text-sm font-medium">
                            {n.title}
                            {!n.read ? <span className="size-1.5 rounded-full bg-brand" aria-label="Unread" /> : null}
                          </p>
                          <p className="text-xs text-fg-muted">{n.body}</p>
                          <p className="mt-1 text-[0.6875rem] text-fg-subtle">{formatAgo(n.at)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </Popover>

          <Popover
            label="Account"
            role="menu"
            className="w-60 p-1.5"
            trigger={(props) => (
              <button type="button" className="rounded-full ring-2 ring-panel" aria-label="Account menu" {...props}>
                <Avatar name={user.name} size="md" />
              </button>
            )}
          >
            {(close) => (
              <>
                <div className="px-3 py-2.5">
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-fg-muted">{user.email}</p>
                </div>
                <div className="my-1 h-px bg-line" />
                {[
                  { href: "/settings", label: "Profile", icon: UserRound },
                  { href: "/settings#preferences", label: "Preferences", icon: Settings },
                ].map((item) => (
                  <Link key={item.label} role="menuitem" href={item.href} onClick={close} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-fg-muted hover:bg-sunken hover:text-fg">
                    <item.icon className="size-4" aria-hidden />
                    {item.label}
                  </Link>
                ))}
                <button type="button" role="menuitem" onClick={close} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger-soft">
                  <LogOut className="size-4" aria-hidden />
                  Sign out
                </button>
              </>
            )}
          </Popover>
        </div>
      </div>

      {/* Below xl the primary nav moves into a scrollable strip so every workspace stays one tap away. */}
      <nav aria-label="Primary" className="hidden gap-1 overflow-x-auto px-4 pb-2 md:flex md:px-6 xl:hidden">
        {primaryNav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                active ? "bg-brand-soft text-brand-strong" : "text-fg-muted hover:bg-panel hover:text-fg",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Dialog open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Navigation" variant="side">
        <nav aria-label="Mobile" className="flex flex-col gap-6">
          {[
            { heading: "Workspaces", items: primaryNav },
            { heading: "Tools", items: [...toolNav.filter((t) => !primaryNav.some((p) => p.href === t.href)), settingsNav] },
          ].map((group) => (
            <div key={group.heading}>
              <p className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-wider text-fg-subtle">{group.heading}</p>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium", active ? "bg-brand-soft text-brand-strong" : "text-fg-muted hover:bg-sunken")}
                      >
                        <item.icon className="size-4" aria-hidden />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </Dialog>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} entries={searchIndex} />
    </header>
  );
}
