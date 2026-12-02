import {
  BadgeCheck,
  FileCheck2,
  FileText,
  Mail,
  Phone,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Tone } from "@/components/ui/badge";
import type { ActivityStatus, ActivityType, HouseholdStatus, OpportunityStage, TaskPriority } from "@/lib/types";

export const activityMeta: Record<ActivityType, { icon: LucideIcon; tone: Tone; iconClass: string }> = {
  Meeting: { icon: Users, tone: "brand", iconClass: "bg-brand-soft text-brand" },
  Call: { icon: Phone, tone: "success", iconClass: "bg-success-soft text-success" },
  Email: { icon: Mail, tone: "warning", iconClass: "bg-warning-soft text-warning" },
  Document: { icon: FileText, tone: "info", iconClass: "bg-info-soft text-info" },
  Suitability: { icon: ShieldCheck, tone: "danger", iconClass: "bg-danger-soft text-danger" },
  Disclosure: { icon: FileCheck2, tone: "brand", iconClass: "bg-brand-soft text-brand" },
  Approval: { icon: BadgeCheck, tone: "success", iconClass: "bg-success-soft text-success" },
};

export const activityStatusTone: Record<ActivityStatus, Tone> = {
  Completed: "success",
  "In Progress": "info",
  Overdue: "danger",
};

export const householdStatusMeta: Record<HouseholdStatus, { label: string; tone: Tone }> = {
  active: { label: "Active", tone: "success" },
  "at-risk": { label: "At risk", tone: "danger" },
  onboarding: { label: "Onboarding", tone: "info" },
};

export const priorityTone: Record<TaskPriority, Tone> = {
  High: "danger",
  Medium: "warning",
  Low: "neutral",
};

export const STAGES: OpportunityStage[] = ["Prospecting", "Discovery", "Proposal", "Negotiation", "Closing"];
