// Data-access layer. Pages read data only through these functions, which are
// async to match a real backend. To connect one, replace each body with a
// fetch to the service (plus auth headers); the signatures can stay as they are.
import "server-only";
import {
  activities,
  advisors,
  contacts,
  currentUser,
  documents,
  events,
  firmAumLabels,
  firmAumSeries,
  firmOffices,
  households,
  notifications,
  offices,
  opportunities,
  relationshipDrivers,
  reports,
  tasks,
} from "./mock-data";
import { daysFrom } from "./format";
import type {
  Activity,
  Advisor,
  AdvisorMetrics,
  AssetClass,
  CalendarEvent,
  Contact,
  CurrentUser,
  DocumentFile,
  Driver,
  Household,
  Notification,
  OfficeMetrics,
  Opportunity,
  OverviewStats,
  ReportDefinition,
  Task,
} from "./types";

export const ASSET_CLASSES: AssetClass[] = ["Equities", "Fixed Income", "Alternatives", "Cash & Equivalents", "Real Assets"];

export async function getCurrentUser(): Promise<CurrentUser> {
  return currentUser;
}

export async function getAdvisors(): Promise<Advisor[]> {
  return advisors;
}

export async function getNotifications(): Promise<Notification[]> {
  return notifications;
}

export async function getOverview(): Promise<OverviewStats> {
  // The seeded households are a sample of the advisor's book, so the trend is
  // taken from the sample and scaled to the reported book total.
  const BOOK_AUM = 1_280_000_000;
  const sample = households[0].aumHistory.map((_, i) => households.reduce((sum, h) => sum + h.aumHistory[i], 0));
  const scale = BOOK_AUM / sample[sample.length - 1];
  return {
    households: 248,
    householdsNew: 12,
    aum: BOOK_AUM,
    aumChange: 0.046,
    aumHistory: sample.map((v) => Math.round(v * scale)),
    openOpportunities: opportunities.length + 23,
    opportunitiesNew: 8,
    activitiesDue: tasks.filter((t) => !t.done && daysFrom(t.due) <= 7).length + 13,
    relationshipHealth: 4.6,
  };
}

/** Book-level allocation for the signed-in advisor, scaled to the reported AUM. */
export async function getBookAllocation() {
  const totals = ASSET_CLASSES.map((assetClass) => ({
    assetClass,
    value: households.reduce((sum, h) => sum + (h.assets.find((a) => a.assetClass === assetClass)?.value ?? 0), 0),
  }));
  const raw = totals.reduce((s, t) => s + t.value, 0);
  const scale = 1_280_000_000 / raw;
  return totals.map((t) => ({ ...t, value: Math.round(t.value * scale) }));
}

export async function getDrivers(): Promise<Driver[]> {
  return relationshipDrivers;
}

export async function getHouseholds(): Promise<Household[]> {
  return households;
}

export async function getHousehold(id: string): Promise<Household | undefined> {
  return households.find((h) => h.id === id);
}

export async function getContacts(): Promise<Contact[]> {
  return contacts;
}

export async function getOpportunities(): Promise<Opportunity[]> {
  return opportunities;
}

export async function getActivities(): Promise<Activity[]> {
  return activities;
}

export async function getRecentActivity(limit = 4): Promise<Activity[]> {
  return activities.slice(0, limit);
}

export async function getTasks(): Promise<Task[]> {
  return tasks;
}

export async function getEvents(): Promise<CalendarEvent[]> {
  return [...events].sort((a, b) => a.start.localeCompare(b.start));
}

export async function getDocuments(householdId?: string): Promise<DocumentFile[]> {
  const list = householdId ? documents.filter((d) => d.householdId === householdId) : documents;
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getReports(): Promise<ReportDefinition[]> {
  return reports;
}

export async function getOfficeMetrics(): Promise<OfficeMetrics[]> {
  return firmOffices.map(({ officeId, ...m }) => ({ office: offices.find((o) => o.id === officeId)!, ...m }));
}

export async function getFirmAum() {
  return firmAumSeries.map((value, i) => ({ label: firmAumLabels[i], value }));
}

export async function getAdvisorMetrics(): Promise<AdvisorMetrics[]> {
  return advisors
    .map((advisor, i) => {
      const book = households.filter((h) => h.advisorId === advisor.id);
      const overdue = tasks.filter((t) => t.advisorId === advisor.id && !t.done && daysFrom(t.due) < 0).length;
      return {
        advisor,
        households: 18 + ((i * 7) % 23) + book.length,
        aum: 140_000_000 + ((i * 37_000_000) % 210_000_000) + book.reduce((s, h) => s + h.aum, 0),
        overdueTouchpoints: overdue + ((i * 3) % 5),
        health: book.length ? book.reduce((s, h) => s + h.health, 0) / book.length : 4.2,
        conversion: 0.18 + ((i * 5) % 17) / 100,
      };
    })
    .sort((a, b) => b.aum - a.aum);
}
