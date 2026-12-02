// Domain model for the Delvoro advisory CRM. A household is the unit of
// relationship: it groups people, legal entities, accounts and history.

export type ID = string;

export interface Advisor {
  id: ID;
  name: string;
  title: string;
  officeId: ID;
}

export interface Office {
  id: ID;
  name: string;
  city: string;
}

export type HouseholdStatus = "active" | "at-risk" | "onboarding";
export type HouseholdTier = "Platinum" | "Gold" | "Silver";

export interface HouseholdMember {
  id: ID;
  name: string;
  relation: "Primary" | "Spouse" | "Dependent" | "Beneficiary";
  detail: string;
}

export type AssetClass = "Equities" | "Fixed Income" | "Alternatives" | "Cash & Equivalents" | "Real Assets";

export interface AssetSlice {
  assetClass: AssetClass;
  value: number;
}

export type EntityType = "Revocable Trust" | "Irrevocable Trust" | "Holding Company" | "Real Estate Entity" | "Private Foundation";

export interface Entity {
  id: ID;
  name: string;
  type: EntityType;
  value: number;
}

export interface RelationshipNote {
  id: ID;
  body: string;
  date: string;
  author: string;
}

export type DocumentKind = "PDF" | "XLSX" | "DOCX";

export interface DocumentFile {
  id: ID;
  name: string;
  kind: DocumentKind;
  date: string;
  householdId: ID;
  category: "Performance" | "Tax" | "Governance" | "Planning" | "Compliance" | "Onboarding";
  sizeKb: number;
}

export interface Household {
  id: ID;
  name: string;
  primaryContact: string;
  location: string;
  clientSince: number;
  nextReview: string;
  lastContact: string;
  advisorId: ID;
  tier: HouseholdTier;
  status: HouseholdStatus;
  /** 0 – 5, derived from touchpoint frequency and engagement. */
  health: number;
  aum: number;
  /** Quarter-over-quarter change, as a fraction (0.074 = 7.4%). */
  aumChange: number;
  aumHistory: number[];
  accounts: number;
  custodians: number;
  members: HouseholdMember[];
  assets: AssetSlice[];
  entities: Entity[];
  notes: RelationshipNote[];
  tags: string[];
}

export interface Contact {
  id: ID;
  name: string;
  householdId: ID;
  role: string;
  email: string;
  phone: string;
  advisorId: ID;
  lastContact: string;
  preferredChannel: "Email" | "Phone" | "In-Person" | "Video";
}

export type OpportunityStage = "Prospecting" | "Discovery" | "Proposal" | "Negotiation" | "Closing";

export interface Opportunity {
  id: ID;
  name: string;
  prospect: string;
  householdId?: ID;
  stage: OpportunityStage;
  value: number;
  probability: number;
  advisorId: ID;
  expectedClose: string;
  source: "Referral" | "Existing Client" | "Event" | "Centre of Influence" | "Inbound";
}

export type ActivityType = "Meeting" | "Call" | "Email" | "Document" | "Suitability" | "Disclosure" | "Approval";
export type Channel = "In-Person" | "Phone" | "Email" | "Portal" | "Video";
export type ComplianceCheck = "complete" | "missing" | "flagged";
export type ActivityStatus = "Completed" | "In Progress" | "Overdue";

export interface Activity {
  id: ID;
  title: string;
  subtitle: string;
  type: ActivityType;
  householdId: ID;
  advisorId: ID;
  at: string;
  channel: Channel;
  check: ComplianceCheck;
  /** Count of required items still outstanding when check is not complete. */
  pendingItems: number;
  status: ActivityStatus;
}

export type TaskPriority = "High" | "Medium" | "Low";

export interface Task {
  id: ID;
  title: string;
  householdId?: ID;
  due: string;
  priority: TaskPriority;
  /** Why the cadence engine generated this task. */
  trigger: "Review cycle" | "Life event" | "Anniversary" | "No contact" | "Compliance" | "Manual";
  done: boolean;
  advisorId: ID;
}

export type MeetingType = "Portfolio Review" | "Retirement Review" | "Financial Plan Review" | "Legacy Planning" | "Tax Planning" | "Discovery";

export interface CalendarEvent {
  id: ID;
  title: string;
  type: MeetingType;
  householdId: ID;
  advisorId: ID;
  start: string;
  durationMin: number;
  location: Channel;
}

export interface ReportDefinition {
  id: ID;
  name: string;
  description: string;
  category: "Pipeline" | "Retention" | "Compliance" | "Book of Business" | "Activity";
  schedule: "Daily" | "Weekly" | "Monthly" | "Quarterly" | "On demand";
  lastRun: string;
  owner: string;
}

export interface Notification {
  id: ID;
  title: string;
  body: string;
  at: string;
  kind: "review" | "compliance" | "pipeline" | "system";
  read: boolean;
}

export interface CurrentUser {
  id: ID;
  name: string;
  firstName: string;
  title: string;
  email: string;
  officeId: ID;
}

/* View models assembled by the API layer. */

export interface OverviewStats {
  households: number;
  householdsNew: number;
  aum: number;
  aumChange: number;
  aumHistory: number[];
  openOpportunities: number;
  opportunitiesNew: number;
  activitiesDue: number;
  relationshipHealth: number;
}

export interface Driver {
  label: string;
  score: number;
}

export interface OfficeMetrics {
  office: Office;
  advisors: number;
  households: number;
  aum: number;
  pipeline: number;
  retention: number;
  health: number;
  touchpointsPerHousehold: number;
}

export interface AdvisorMetrics {
  advisor: Advisor;
  households: number;
  aum: number;
  overdueTouchpoints: number;
  health: number;
  conversion: number;
}
