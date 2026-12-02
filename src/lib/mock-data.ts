// Seed data for the frontend. Everything the UI shows comes from here through
// src/lib/api.ts, so swapping in a real backend only touches the API layer.
//
// Dates are fixed around REFERENCE_DATE (not Date.now()) so server and client
// renders always agree and screenshots stay stable.
import type {
  Activity,
  ActivityStatus,
  ActivityType,
  Advisor,
  AssetClass,
  CalendarEvent,
  Channel,
  ComplianceCheck,
  Contact,
  CurrentUser,
  DocumentFile,
  Household,
  Notification,
  Office,
  Opportunity,
  ReportDefinition,
  Task,
} from "./types";

export const REFERENCE_DATE = "2026-12-02T09:00:00";

const day = (offset: number, time = "09:00") => {
  const d = new Date(`2026-12-02T${time}:00`);
  d.setDate(d.getDate() + offset);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
};

/** Small deterministic PRNG so generated rows are identical on every render. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const offices: Office[] = [
  { id: "of-sco", name: "Scottsdale", city: "Scottsdale, AZ" },
  { id: "of-chi", name: "Chicago", city: "Chicago, IL" },
  { id: "of-bos", name: "Boston", city: "Boston, MA" },
  { id: "of-aus", name: "Austin", city: "Austin, TX" },
  { id: "of-sea", name: "Seattle", city: "Seattle, WA" },
];

export const advisors: Advisor[] = [
  { id: "ad-sm", name: "Samantha Reyes", title: "Senior Wealth Advisor", officeId: "of-sco" },
  { id: "ad-jm", name: "Jarah Mitchell", title: "Wealth Advisor", officeId: "of-sco" },
  { id: "ad-da", name: "David Anderson", title: "Senior Advisor", officeId: "of-chi" },
  { id: "ad-oc", name: "Olivia Chen", title: "Financial Planner", officeId: "of-bos" },
  { id: "ad-ew", name: "Ethan Williams", title: "Associate Advisor", officeId: "of-aus" },
  { id: "ad-sh", name: "Sarah Mitchell", title: "Wealth Advisor", officeId: "of-chi" },
  { id: "ad-mk", name: "Marcus King", title: "Senior Wealth Advisor", officeId: "of-sea" },
  { id: "ad-pn", name: "Priya Nair", title: "Financial Planner", officeId: "of-bos" },
];

export const currentUser: CurrentUser = {
  id: "ad-sm",
  name: "Samantha Reyes",
  firstName: "Samantha",
  title: "Senior Wealth Advisor",
  email: "samantha.reyes@delvoro.com",
  officeId: "of-sco",
};

const allocation = (total: number, mix: [number, number, number, number, number]) => {
  const classes: AssetClass[] = ["Equities", "Fixed Income", "Alternatives", "Cash & Equivalents", "Real Assets"];
  return classes.map((assetClass, i) => ({ assetClass, value: Math.round(total * mix[i]) }));
};

const history = (end: number, change: number, seed: number) => {
  const rand = seeded(seed);
  const start = end / (1 + change * 4);
  return Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    const noise = 1 + (rand() - 0.5) * 0.025;
    return Math.round((start + (end - start) * t) * (i === 11 ? 1 : noise));
  });
};

type HouseholdSeed = Omit<Household, "assets" | "aumHistory"> & {
  mix: [number, number, number, number, number];
};

const householdSeeds: HouseholdSeed[] = [
  {
    id: "hh-martin",
    name: "Martin Family Office",
    primaryContact: "Tom & Emily Martin",
    location: "Scottsdale, Arizona",
    clientSince: 2012,
    nextReview: day(5, "10:30"),
    lastContact: day(-6),
    advisorId: "ad-sm",
    tier: "Platinum",
    status: "active",
    health: 4.8,
    aum: 128_700_000,
    aumChange: 0.074,
    accounts: 18,
    custodians: 6,
    mix: [0.4, 0.22, 0.17, 0.12, 0.09],
    members: [
      { id: "m1", name: "Tom Martin", relation: "Primary", detail: "Managing Partner, Martin Holdings" },
      { id: "m2", name: "Emily Martin", relation: "Spouse", detail: "Philanthropist" },
      { id: "m3", name: "Sophia Martin", relation: "Dependent", detail: "Student, Stanford" },
      { id: "m4", name: "James Martin", relation: "Dependent", detail: "Student" },
    ],
    entities: [
      { id: "e1", name: "Martin Family Trust", type: "Irrevocable Trust", value: 48_200_000 },
      { id: "e2", name: "Martin Dynasty Trust", type: "Irrevocable Trust", value: 32_600_000 },
      { id: "e3", name: "Martin Holdings LLC", type: "Holding Company", value: 18_400_000 },
      { id: "e4", name: "Martin Residence LLC", type: "Real Estate Entity", value: 12_800_000 },
      { id: "e5", name: "Martin Philanthropic Fund", type: "Private Foundation", value: 6_700_000 },
    ],
    notes: [
      { id: "n1", body: "Discussed philanthropic goals and impact focus areas for the foundation in 2027.", date: day(-12), author: "Samantha Reyes" },
      { id: "n2", body: "Tom interested in private credit opportunities; send the Q1 allocation memo.", date: day(-40), author: "Michael Anderson" },
      { id: "n3", body: "Planning a European family trip in August; confirm liquidity needs beforehand.", date: day(-62), author: "Sarah Mitchell" },
    ],
    tags: ["Multi-generational", "Foundation", "Private credit"],
  },
  {
    id: "hh-bennett",
    name: "Bennett Family Trust",
    primaryContact: "James & Laura Bennett",
    location: "Paradise Valley, Arizona",
    clientSince: 2015,
    nextReview: day(1, "10:30"),
    lastContact: day(-21),
    advisorId: "ad-sm",
    tier: "Platinum",
    status: "active",
    health: 4.6,
    aum: 86_400_000,
    aumChange: 0.052,
    accounts: 11,
    custodians: 3,
    mix: [0.46, 0.25, 0.12, 0.09, 0.08],
    members: [
      { id: "m1", name: "James Bennett", relation: "Primary", detail: "Retired surgeon" },
      { id: "m2", name: "Laura Bennett", relation: "Spouse", detail: "Board member, Phoenix Art Museum" },
      { id: "m3", name: "Claire Bennett", relation: "Beneficiary", detail: "Architect" },
    ],
    entities: [
      { id: "e1", name: "Bennett Family Trust", type: "Revocable Trust", value: 61_000_000 },
      { id: "e2", name: "Bennett Giving Fund", type: "Private Foundation", value: 4_200_000 },
    ],
    notes: [{ id: "n1", body: "Laura wants to revisit the gifting strategy for grandchildren's 529 plans.", date: day(-21), author: "Samantha Reyes" }],
    tags: ["Retired", "Gifting"],
  },
  {
    id: "hh-harper",
    name: "Harper Household",
    primaryContact: "Michael Harper",
    location: "Tempe, Arizona",
    clientSince: 2019,
    nextReview: day(2, "14:00"),
    lastContact: day(-48),
    advisorId: "ad-sm",
    tier: "Gold",
    status: "active",
    health: 4.1,
    aum: 24_800_000,
    aumChange: 0.031,
    accounts: 6,
    custodians: 2,
    mix: [0.55, 0.3, 0.05, 0.06, 0.04],
    members: [
      { id: "m1", name: "Michael Harper", relation: "Primary", detail: "VP Engineering, Copperline" },
      { id: "m2", name: "Dana Harper", relation: "Spouse", detail: "Pediatrician" },
    ],
    entities: [{ id: "e1", name: "Harper 529 Plan", type: "Revocable Trust", value: 640_000 }],
    notes: [{ id: "n1", body: "Retirement target moved up to 2032. Rerun the income plan before the review.", date: day(-48), author: "Samantha Reyes" }],
    tags: ["Pre-retiree", "Equity comp"],
  },
  {
    id: "hh-chen",
    name: "Chen Household",
    primaryContact: "Olivia Chen",
    location: "Phoenix, Arizona",
    clientSince: 2021,
    nextReview: day(4, "11:00"),
    lastContact: day(-14),
    advisorId: "ad-sm",
    tier: "Gold",
    status: "active",
    health: 4.4,
    aum: 18_200_000,
    aumChange: 0.088,
    accounts: 5,
    custodians: 2,
    mix: [0.6, 0.2, 0.08, 0.08, 0.04],
    members: [
      { id: "m1", name: "Olivia Chen", relation: "Primary", detail: "Founder, Lumen Health" },
      { id: "m2", name: "Kevin Chen", relation: "Spouse", detail: "Professor, ASU" },
    ],
    entities: [{ id: "e1", name: "Chen Family Trust", type: "Revocable Trust", value: 12_100_000 }],
    notes: [{ id: "n1", body: "Liquidity event expected in Q2 after the Series C secondary.", date: day(-14), author: "Samantha Reyes" }],
    tags: ["Founder", "Liquidity event"],
  },
  {
    id: "hh-miller",
    name: "Miller Investment Group",
    primaryContact: "Robert & Susan Miller",
    location: "Chicago, Illinois",
    clientSince: 2009,
    nextReview: day(7, "09:30"),
    lastContact: day(-95),
    advisorId: "ad-da",
    tier: "Platinum",
    status: "at-risk",
    health: 3.2,
    aum: 64_300_000,
    aumChange: -0.021,
    accounts: 9,
    custodians: 4,
    mix: [0.38, 0.32, 0.14, 0.1, 0.06],
    members: [
      { id: "m1", name: "Robert Miller", relation: "Primary", detail: "Chairman, Miller Logistics" },
      { id: "m2", name: "Susan Miller", relation: "Spouse", detail: "Retired" },
      { id: "m3", name: "Grant Miller", relation: "Beneficiary", detail: "CEO, Miller Logistics" },
    ],
    entities: [
      { id: "e1", name: "Miller Legacy Trust", type: "Irrevocable Trust", value: 28_000_000 },
      { id: "e2", name: "Miller Holdings LP", type: "Holding Company", value: 19_500_000 },
    ],
    notes: [{ id: "n1", body: "Grant raised fee concerns at the last meeting. Prepare a value-of-advice summary.", date: day(-95), author: "David Anderson" }],
    tags: ["Legacy planning", "Fee sensitive"],
  },
  {
    id: "hh-thompson",
    name: "The Thompson Family",
    primaryContact: "Alan & Grace Thompson",
    location: "Boston, Massachusetts",
    clientSince: 2017,
    nextReview: day(12, "13:00"),
    lastContact: day(-9),
    advisorId: "ad-oc",
    tier: "Gold",
    status: "active",
    health: 4.5,
    aum: 31_600_000,
    aumChange: 0.046,
    accounts: 7,
    custodians: 2,
    mix: [0.48, 0.28, 0.1, 0.08, 0.06],
    members: [
      { id: "m1", name: "Alan Thompson", relation: "Primary", detail: "Partner, Thompson & Lowe LLP" },
      { id: "m2", name: "Grace Thompson", relation: "Spouse", detail: "Author" },
      { id: "m3", name: "Leo Thompson", relation: "Dependent", detail: "High school" },
    ],
    entities: [{ id: "e1", name: "Thompson Irrevocable Trust", type: "Irrevocable Trust", value: 9_800_000 }],
    notes: [{ id: "n1", body: "Estate plan refresh signed off by counsel. File the updated documents.", date: day(-9), author: "Olivia Chen" }],
    tags: ["Estate planning"],
  },
  {
    id: "hh-davis",
    name: "Davis Family Trust",
    primaryContact: "Henry Davis",
    location: "Austin, Texas",
    clientSince: 2016,
    nextReview: day(18, "10:00"),
    lastContact: day(-33),
    advisorId: "ad-ew",
    tier: "Gold",
    status: "active",
    health: 3.9,
    aum: 22_900_000,
    aumChange: 0.018,
    accounts: 5,
    custodians: 2,
    mix: [0.5, 0.3, 0.07, 0.08, 0.05],
    members: [
      { id: "m1", name: "Henry Davis", relation: "Primary", detail: "Rancher and investor" },
      { id: "m2", name: "Ruth Davis", relation: "Spouse", detail: "Retired teacher" },
    ],
    entities: [{ id: "e1", name: "Davis Ranch LLC", type: "Real Estate Entity", value: 7_400_000 }],
    notes: [{ id: "n1", body: "Annual suitability review due; risk tolerance questionnaire not yet returned.", date: day(-33), author: "Ethan Williams" }],
    tags: ["Agriculture", "Real estate"],
  },
  {
    id: "hh-wilson",
    name: "Wilson Joint Account",
    primaryContact: "Jennifer & Mark Wilson",
    location: "Seattle, Washington",
    clientSince: 2020,
    nextReview: day(25, "15:00"),
    lastContact: day(-71),
    advisorId: "ad-mk",
    tier: "Silver",
    status: "at-risk",
    health: 3.4,
    aum: 8_700_000,
    aumChange: -0.012,
    accounts: 3,
    custodians: 1,
    mix: [0.62, 0.22, 0.04, 0.09, 0.03],
    members: [
      { id: "m1", name: "Jennifer Wilson", relation: "Primary", detail: "Director, Cascade Cloud" },
      { id: "m2", name: "Mark Wilson", relation: "Spouse", detail: "Architect" },
    ],
    entities: [],
    notes: [{ id: "n1", body: "Missed the Q3 check-in. Jennifer prefers short video calls in the evening.", date: day(-71), author: "Marcus King" }],
    tags: ["Tech executive"],
  },
  {
    id: "hh-johnson",
    name: "Johnson Brokerage",
    primaryContact: "Patricia Johnson",
    location: "Chicago, Illinois",
    clientSince: 2014,
    nextReview: day(9, "11:30"),
    lastContact: day(-18),
    advisorId: "ad-sh",
    tier: "Silver",
    status: "active",
    health: 4.2,
    aum: 12_400_000,
    aumChange: 0.029,
    accounts: 4,
    custodians: 1,
    mix: [0.44, 0.36, 0.06, 0.1, 0.04],
    members: [{ id: "m1", name: "Patricia Johnson", relation: "Primary", detail: "Retired CFO" }],
    entities: [{ id: "e1", name: "Johnson Charitable Remainder Trust", type: "Irrevocable Trust", value: 2_300_000 }],
    notes: [{ id: "n1", body: "Approved discretionary authority for the core equity sleeve.", date: day(-18), author: "Sarah Mitchell" }],
    tags: ["Retired", "Charitable"],
  },
  {
    id: "hh-okafor",
    name: "Okafor Household",
    primaryContact: "Chidi & Amara Okafor",
    location: "Boston, Massachusetts",
    clientSince: 2026,
    nextReview: day(14, "16:00"),
    lastContact: day(-3),
    advisorId: "ad-pn",
    tier: "Gold",
    status: "onboarding",
    health: 4.3,
    aum: 15_200_000,
    aumChange: 0.11,
    accounts: 4,
    custodians: 2,
    mix: [0.52, 0.24, 0.1, 0.1, 0.04],
    members: [
      { id: "m1", name: "Chidi Okafor", relation: "Primary", detail: "Cardiologist" },
      { id: "m2", name: "Amara Okafor", relation: "Spouse", detail: "Partner, venture fund" },
    ],
    entities: [],
    notes: [{ id: "n1", body: "Account transfers from previous custodian 70% complete.", date: day(-3), author: "Priya Nair" }],
    tags: ["New client", "Medical professional"],
  },
  {
    id: "hh-alvarez",
    name: "Alvarez Holdings",
    primaryContact: "Mateo Alvarez",
    location: "Austin, Texas",
    clientSince: 2018,
    nextReview: day(21, "10:00"),
    lastContact: day(-27),
    advisorId: "ad-ew",
    tier: "Gold",
    status: "active",
    health: 4.0,
    aum: 27_300_000,
    aumChange: 0.036,
    accounts: 6,
    custodians: 3,
    mix: [0.42, 0.2, 0.2, 0.1, 0.08],
    members: [
      { id: "m1", name: "Mateo Alvarez", relation: "Primary", detail: "Founder, Alvarez Restaurants" },
      { id: "m2", name: "Lucia Alvarez", relation: "Spouse", detail: "Interior designer" },
    ],
    entities: [{ id: "e1", name: "Alvarez Holdings LLC", type: "Holding Company", value: 11_000_000 }],
    notes: [{ id: "n1", body: "Exploring a sale of two restaurant locations in 2027.", date: day(-27), author: "Ethan Williams" }],
    tags: ["Business owner"],
  },
  {
    id: "hh-park",
    name: "Park Family",
    primaryContact: "Daniel Park",
    location: "Seattle, Washington",
    clientSince: 2022,
    nextReview: day(30, "09:00"),
    lastContact: day(-11),
    advisorId: "ad-mk",
    tier: "Silver",
    status: "active",
    health: 4.4,
    aum: 9_900_000,
    aumChange: 0.062,
    accounts: 3,
    custodians: 1,
    mix: [0.58, 0.22, 0.06, 0.1, 0.04],
    members: [
      { id: "m1", name: "Daniel Park", relation: "Primary", detail: "Principal Engineer" },
      { id: "m2", name: "Hana Park", relation: "Spouse", detail: "Product designer" },
    ],
    entities: [],
    notes: [{ id: "n1", body: "RSU vesting schedule uploaded; set up a 10b5-1 conversation.", date: day(-11), author: "Marcus King" }],
    tags: ["Equity comp"],
  },
];

export const households: Household[] = householdSeeds.map(({ mix, ...h }, i) => ({
  ...h,
  assets: allocation(h.aum, mix),
  aumHistory: history(h.aum, h.aumChange, i + 7),
}));

const hh = (id: string) => households.find((h) => h.id === id)!;

export const contacts: Contact[] = households.flatMap((h) =>
  h.members
    .filter((m) => m.relation !== "Dependent")
    .map((m, i) => {
      const [first, last] = m.name.toLowerCase().split(" ");
      return {
        id: `${h.id}-${m.id}`,
        name: m.name,
        householdId: h.id,
        role: m.relation === "Primary" ? "Primary Contact" : m.relation,
        email: `${first}.${last}@${last}mail.com`,
        phone: `(480) 555-${String(1200 + h.name.length * 37 + i * 11).slice(-4)}`,
        advisorId: h.advisorId,
        lastContact: h.lastContact,
        preferredChannel: (["In-Person", "Phone", "Email", "Video"] as const)[(h.name.length + i) % 4],
      };
    }),
);

export const opportunities: Opportunity[] = [
  { id: "op-1", name: "Private credit sleeve", prospect: "Martin Family Office", householdId: "hh-martin", stage: "Proposal", value: 8_500_000, probability: 0.55, advisorId: "ad-sm", expectedClose: day(28), source: "Existing Client" },
  { id: "op-2", name: "Liquidity event planning", prospect: "Chen Household", householdId: "hh-chen", stage: "Discovery", value: 14_000_000, probability: 0.35, advisorId: "ad-sm", expectedClose: day(120), source: "Existing Client" },
  { id: "op-3", name: "Consolidate held-away 401(k)", prospect: "Harper Household", householdId: "hh-harper", stage: "Negotiation", value: 1_900_000, probability: 0.7, advisorId: "ad-sm", expectedClose: day(14), source: "Existing Client" },
  { id: "op-4", name: "New relationship: Whitfield", prospect: "Whitfield Family", stage: "Prospecting", value: 22_000_000, probability: 0.15, advisorId: "ad-sm", expectedClose: day(150), source: "Referral" },
  { id: "op-5", name: "Business sale proceeds", prospect: "Alvarez Holdings", householdId: "hh-alvarez", stage: "Discovery", value: 6_200_000, probability: 0.4, advisorId: "ad-ew", expectedClose: day(180), source: "Existing Client" },
  { id: "op-6", name: "Next-gen onboarding: Grant Miller", prospect: "Miller Investment Group", householdId: "hh-miller", stage: "Proposal", value: 9_400_000, probability: 0.45, advisorId: "ad-da", expectedClose: day(45), source: "Existing Client" },
  { id: "op-7", name: "New relationship: Novak", prospect: "Novak Family", stage: "Prospecting", value: 5_100_000, probability: 0.1, advisorId: "ad-oc", expectedClose: day(160), source: "Event" },
  { id: "op-8", name: "Foundation OCIO mandate", prospect: "Bennett Giving Fund", householdId: "hh-bennett", stage: "Closing", value: 4_200_000, probability: 0.9, advisorId: "ad-sm", expectedClose: day(6), source: "Existing Client" },
  { id: "op-9", name: "Physician group 401(k)", prospect: "Desert Cardiology Partners", stage: "Negotiation", value: 12_800_000, probability: 0.6, advisorId: "ad-jm", expectedClose: day(35), source: "Centre of Influence" },
  { id: "op-10", name: "New relationship: Osei", prospect: "Osei Household", stage: "Discovery", value: 3_600_000, probability: 0.3, advisorId: "ad-pn", expectedClose: day(90), source: "Inbound" },
  { id: "op-11", name: "Custodian transfer completion", prospect: "Okafor Household", householdId: "hh-okafor", stage: "Closing", value: 4_600_000, probability: 0.95, advisorId: "ad-pn", expectedClose: day(10), source: "Referral" },
  { id: "op-12", name: "New relationship: Lindqvist", prospect: "Lindqvist Trust", stage: "Prospecting", value: 18_000_000, probability: 0.12, advisorId: "ad-mk", expectedClose: day(200), source: "Centre of Influence" },
  { id: "op-13", name: "RSU diversification", prospect: "Park Family", householdId: "hh-park", stage: "Proposal", value: 2_300_000, probability: 0.5, advisorId: "ad-mk", expectedClose: day(40), source: "Existing Client" },
  { id: "op-14", name: "Annuity review rollover", prospect: "Johnson Brokerage", householdId: "hh-johnson", stage: "Negotiation", value: 1_400_000, probability: 0.65, advisorId: "ad-sh", expectedClose: day(20), source: "Existing Client" },
];

const activityTemplates: { title: string; subtitle: string; type: ActivityType; channel: Channel }[] = [
  { title: "Quarterly Review Meeting", subtitle: "Portfolio Review", type: "Meeting", channel: "In-Person" },
  { title: "Strategy Call", subtitle: "Tax Loss Harvesting", type: "Call", channel: "Phone" },
  { title: "Investment Update Email", subtitle: "Market Update & Outlook", type: "Email", channel: "Email" },
  { title: "New Account Documents", subtitle: "IRA Account Opening", type: "Document", channel: "Portal" },
  { title: "Suitability Review", subtitle: "Annual Review 2026", type: "Suitability", channel: "Portal" },
  { title: "Disclosure Delivery", subtitle: "Form ADV Update", type: "Disclosure", channel: "Email" },
  { title: "Advisory Approval", subtitle: "Discretionary Authority", type: "Approval", channel: "Portal" },
  { title: "Planning Session", subtitle: "Estate Plan Walkthrough", type: "Meeting", channel: "Video" },
  { title: "Check-in Call", subtitle: "Cash Flow Needs", type: "Call", channel: "Phone" },
  { title: "Beneficiary Update", subtitle: "Trust Amendment", type: "Document", channel: "Portal" },
];

function buildActivities(): Activity[] {
  const rand = seeded(42);
  const rows: Activity[] = [];
  for (let i = 0; i < 148; i++) {
    const t = activityTemplates[Math.floor(rand() * activityTemplates.length)];
    const h = households[Math.floor(rand() * households.length)];
    const roll = rand();
    const check: ComplianceCheck = roll < 0.86 ? "complete" : roll < 0.96 ? "missing" : "flagged";
    const status: ActivityStatus = check === "complete" ? "Completed" : check === "missing" ? "In Progress" : "Overdue";
    const hour = 8 + Math.floor(rand() * 9);
    const minute = rand() < 0.5 ? "00" : "30";
    rows.push({
      id: `act-${1000 + i}`,
      ...t,
      householdId: h.id,
      advisorId: h.advisorId,
      at: day(-1 - Math.floor(i / 3), `${String(hour).padStart(2, "0")}:${minute}`),
      check,
      pendingItems: check === "complete" ? 0 : 1 + Math.floor(rand() * 3),
      status,
    });
  }
  return rows;
}

export const activities: Activity[] = buildActivities();

export const tasks: Task[] = [
  { id: "t-1", title: "Prepare for Harper review", householdId: "hh-harper", due: day(1), priority: "High", trigger: "Review cycle", done: false, advisorId: "ad-sm" },
  { id: "t-2", title: "Quarterly market update to Platinum households", due: day(1), priority: "Medium", trigger: "Review cycle", done: false, advisorId: "ad-sm" },
  { id: "t-3", title: "Follow up with new prospect: Whitfield", due: day(2), priority: "Medium", trigger: "Manual", done: false, advisorId: "ad-sm" },
  { id: "t-4", title: "Congratulate Sophia Martin on graduation", householdId: "hh-martin", due: day(3), priority: "Low", trigger: "Life event", done: false, advisorId: "ad-sm" },
  { id: "t-5", title: "Collect risk questionnaire from Chen Household", householdId: "hh-chen", due: day(0), priority: "High", trigger: "Compliance", done: false, advisorId: "ad-sm" },
  { id: "t-6", title: "10-year client anniversary note: Bennett", householdId: "hh-bennett", due: day(4), priority: "Low", trigger: "Anniversary", done: false, advisorId: "ad-sm" },
  { id: "t-7", title: "Re-engage Miller Investment Group (95 days)", householdId: "hh-miller", due: day(-2), priority: "High", trigger: "No contact", done: false, advisorId: "ad-da" },
  { id: "t-8", title: "Send Form ADV Part 2 to Okafor Household", householdId: "hh-okafor", due: day(0), priority: "Medium", trigger: "Compliance", done: true, advisorId: "ad-pn" },
  { id: "t-9", title: "Schedule estate review with counsel", householdId: "hh-thompson", due: day(6), priority: "Medium", trigger: "Review cycle", done: false, advisorId: "ad-oc" },
  { id: "t-10", title: "Re-engage Wilson Joint Account (71 days)", householdId: "hh-wilson", due: day(-1), priority: "High", trigger: "No contact", done: false, advisorId: "ad-mk" },
  { id: "t-11", title: "Update Martin foundation grant schedule", householdId: "hh-martin", due: day(8), priority: "Low", trigger: "Manual", done: false, advisorId: "ad-sm" },
  { id: "t-12", title: "Confirm RMD distribution for Johnson", householdId: "hh-johnson", due: day(5), priority: "High", trigger: "Compliance", done: false, advisorId: "ad-sh" },
];

export const events: CalendarEvent[] = [
  { id: "ev-1", title: "James & Laura Bennett", type: "Portfolio Review", householdId: "hh-bennett", advisorId: "ad-sm", start: day(1, "10:30"), durationMin: 60, location: "In-Person" },
  { id: "ev-2", title: "Michael Harper", type: "Retirement Review", householdId: "hh-harper", advisorId: "ad-sm", start: day(2, "14:00"), durationMin: 60, location: "Video" },
  { id: "ev-3", title: "Olivia Chen", type: "Financial Plan Review", householdId: "hh-chen", advisorId: "ad-sm", start: day(4, "11:00"), durationMin: 45, location: "In-Person" },
  { id: "ev-4", title: "Tom & Emily Martin", type: "Legacy Planning", householdId: "hh-martin", advisorId: "ad-sm", start: day(5, "10:30"), durationMin: 90, location: "In-Person" },
  { id: "ev-5", title: "Robert & Susan Miller", type: "Portfolio Review", householdId: "hh-miller", advisorId: "ad-da", start: day(7, "09:30"), durationMin: 60, location: "In-Person" },
  { id: "ev-6", title: "Patricia Johnson", type: "Tax Planning", householdId: "hh-johnson", advisorId: "ad-sh", start: day(9, "11:30"), durationMin: 45, location: "Phone" },
  { id: "ev-7", title: "Whitfield Family", type: "Discovery", householdId: "hh-martin", advisorId: "ad-sm", start: day(0, "15:00"), durationMin: 60, location: "Video" },
  { id: "ev-8", title: "Martin foundation board", type: "Legacy Planning", householdId: "hh-martin", advisorId: "ad-sm", start: day(0, "11:00"), durationMin: 60, location: "In-Person" },
  { id: "ev-9", title: "Chen tax projection", type: "Tax Planning", householdId: "hh-chen", advisorId: "ad-sm", start: day(3, "09:00"), durationMin: 30, location: "Phone" },
  { id: "ev-10", title: "Bennett gifting strategy", type: "Financial Plan Review", householdId: "hh-bennett", advisorId: "ad-sm", start: day(3, "13:30"), durationMin: 45, location: "Video" },
];

export const documents: DocumentFile[] = [
  { id: "d-1", name: "Q4 2026 Performance Report", kind: "PDF", date: day(-1), householdId: "hh-martin", category: "Performance", sizeKb: 1840 },
  { id: "d-2", name: "Tax Planning Summary", kind: "PDF", date: day(-15), householdId: "hh-martin", category: "Tax", sizeKb: 620 },
  { id: "d-3", name: "Family Governance Charter", kind: "DOCX", date: day(-30), householdId: "hh-martin", category: "Governance", sizeKb: 284 },
  { id: "d-4", name: "Philanthropic Impact Report", kind: "PDF", date: day(-45), householdId: "hh-martin", category: "Planning", sizeKb: 2310 },
  { id: "d-5", name: "Retirement Income Projection", kind: "XLSX", date: day(-8), householdId: "hh-harper", category: "Planning", sizeKb: 145 },
  { id: "d-6", name: "Suitability Questionnaire 2026", kind: "PDF", date: day(-33), householdId: "hh-davis", category: "Compliance", sizeKb: 310 },
  { id: "d-7", name: "Form ADV Part 2A Acknowledgement", kind: "PDF", date: day(-3), householdId: "hh-okafor", category: "Compliance", sizeKb: 190 },
  { id: "d-8", name: "Account Transfer Authorization", kind: "PDF", date: day(-4), householdId: "hh-okafor", category: "Onboarding", sizeKb: 402 },
  { id: "d-9", name: "Estate Plan Summary", kind: "PDF", date: day(-9), householdId: "hh-thompson", category: "Planning", sizeKb: 760 },
  { id: "d-10", name: "Gifting Strategy Worksheet", kind: "XLSX", date: day(-21), householdId: "hh-bennett", category: "Tax", sizeKb: 98 },
  { id: "d-11", name: "Value of Advice Summary", kind: "DOCX", date: day(-6), householdId: "hh-miller", category: "Performance", sizeKb: 210 },
  { id: "d-12", name: "Discretionary Authority Agreement", kind: "PDF", date: day(-18), householdId: "hh-johnson", category: "Compliance", sizeKb: 355 },
];

export const reports: ReportDefinition[] = [
  { id: "r-1", name: "Book of Business Summary", description: "AUM, flows and household count by advisor and office.", category: "Book of Business", schedule: "Monthly", lastRun: day(-2), owner: "Samantha Reyes" },
  { id: "r-2", name: "Pipeline by Stage", description: "Open opportunities, weighted value and expected close dates.", category: "Pipeline", schedule: "Weekly", lastRun: day(-1), owner: "Samantha Reyes" },
  { id: "r-3", name: "Compliance Audit Export", description: "Every logged advisor-client interaction with check status, for regulators.", category: "Compliance", schedule: "Quarterly", lastRun: day(-14), owner: "Compliance Team" },
  { id: "r-4", name: "Relationship Health Watchlist", description: "Households with falling health scores or missed touchpoints.", category: "Retention", schedule: "Weekly", lastRun: day(-1), owner: "Leadership" },
  { id: "r-5", name: "Touchpoint Cadence Adherence", description: "Planned vs completed reviews per advisor against firm standards.", category: "Activity", schedule: "Monthly", lastRun: day(-5), owner: "Leadership" },
  { id: "r-6", name: "Suitability Review Status", description: "Annual suitability reviews completed, pending and overdue.", category: "Compliance", schedule: "Monthly", lastRun: day(-9), owner: "Compliance Team" },
  { id: "r-7", name: "Net New Assets", description: "Inflows and outflows by source, office and advisor.", category: "Book of Business", schedule: "Monthly", lastRun: day(-2), owner: "Finance" },
  { id: "r-8", name: "Pre-meeting Briefing Pack", description: "Portfolio snapshot, plan status and recent notes for one household.", category: "Activity", schedule: "On demand", lastRun: day(0), owner: "Samantha Reyes" },
];

export const notifications: Notification[] = [
  { id: "no-1", title: "Review tomorrow", body: "James & Laura Bennett, Portfolio Review at 10:30 AM.", at: day(0, "08:15"), kind: "review", read: false },
  { id: "no-2", title: "Compliance flag", body: "Davis Family Trust suitability review is missing 2 required items.", at: day(-1, "16:40"), kind: "compliance", read: false },
  { id: "no-3", title: "Opportunity moved to Closing", body: "Foundation OCIO mandate, $4.2M.", at: day(-1, "11:05"), kind: "pipeline", read: false },
  { id: "no-4", title: "Data sync complete", body: "Portfolio positions refreshed from 6 custodians.", at: day(-1, "06:00"), kind: "system", read: true },
];

export const relationshipDrivers = [
  { label: "Communication", score: 4.8 },
  { label: "Trust", score: 4.7 },
  { label: "Plan Alignment", score: 4.6 },
  { label: "Service Satisfaction", score: 4.6 },
  { label: "Responsiveness", score: 4.4 },
];

/** Firm-wide figures for the leadership view (the seeded book is a sample of the firm). */
export const firmOffices = [
  { officeId: "of-sco", advisors: 74, households: 1210, aum: 3_420_000_000, pipeline: 186_000_000, retention: 0.978, health: 4.6, touchpointsPerHousehold: 7.8 },
  { officeId: "of-chi", advisors: 68, households: 1084, aum: 2_910_000_000, pipeline: 142_000_000, retention: 0.951, health: 4.2, touchpointsPerHousehold: 6.1 },
  { officeId: "of-bos", advisors: 61, households: 962, aum: 2_760_000_000, pipeline: 151_000_000, retention: 0.969, health: 4.5, touchpointsPerHousehold: 7.2 },
  { officeId: "of-aus", advisors: 59, households: 871, aum: 1_980_000_000, pipeline: 118_000_000, retention: 0.962, health: 4.3, touchpointsPerHousehold: 6.8 },
  { officeId: "of-sea", advisors: 58, households: 803, aum: 1_870_000_000, pipeline: 97_000_000, retention: 0.944, health: 4.1, touchpointsPerHousehold: 5.6 },
];

/** Monthly firm AUM in $B, last 12 months. */
export const firmAumSeries = [11.2, 11.4, 11.3, 11.6, 11.8, 11.9, 12.1, 12.0, 12.3, 12.6, 12.7, 12.94];
export const firmAumLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export { hh as householdById };
