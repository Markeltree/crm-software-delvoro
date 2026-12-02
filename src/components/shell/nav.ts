import {
  BarChart3,
  Briefcase,
  CalendarDays,
  FileText,
  FolderOpen,
  Home,
  ListChecks,
  Settings,
  ShieldCheck,
  Target,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Primary workspaces, shown in the top bar. */
export const primaryNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/households", label: "Households", icon: UsersRound },
  { href: "/relationships", label: "Relationships", icon: Users },
  { href: "/opportunities", label: "Opportunities", icon: Target },
  { href: "/planning", label: "Planning", icon: ListChecks },
  { href: "/compliance", label: "Compliance", icon: ShieldCheck },
  { href: "/insights", label: "Insights", icon: BarChart3 },
  { href: "/reports", label: "Reports", icon: FileText },
];

/** Day-to-day tools, shown in the icon rail. */
export const toolNav: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/households", label: "Households", icon: Briefcase },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/planning", label: "Tasks", icon: ListChecks },
  { href: "/compliance", label: "Compliance", icon: ShieldCheck },
  { href: "/documents", label: "Documents", icon: FolderOpen },
];

export const settingsNav: NavItem = { href: "/settings", label: "Settings", icon: Settings };

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
