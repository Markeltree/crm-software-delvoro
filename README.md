# Delvoro CRM (frontend)

Relationship management for Delvoro Financial Advisory Group advisors. Built with Next.js 16 (App Router), React 19, TypeScript (strict) and Tailwind CSS v4. Frontend only: it runs on seeded data.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint && npm run typecheck
```

## Screens

| Route | What it is |
|---|---|
| `/dashboard` | Advisor daily overview: KPIs, upcoming reviews, AUM by asset class, pipeline funnel, activity, relationship drivers, tasks |
| `/households`, `/households/[id]` | Household directory (cards or table, search, filters, sort) and the Household Relationship Hub (members, assets, trusts and entities, meetings, dates, notes, documents) |
| `/relationships` | Every person across households, with a contact-cadence check against the 60-day firm standard |
| `/opportunities` | Kanban pipeline: drag and drop, or arrow buttons for keyboard users |
| `/planning` | Cadence engine task queue (overdue, today, this week, by trigger), review cycle, touchpoint standards |
| `/compliance` | Audit trail: type filters, search, filters, pagination, row selection, CSV export, detail drawer |
| `/insights` | Leadership view: firm AUM trend, retention watchlist, office performance, advisor leaderboard |
| `/reports`, `/calendar`, `/documents`, `/settings` | Report library, two-week meeting calendar, document list, profile, notifications and integrations |

Global: Ctrl/⌘ + K search, notifications, account menu, a mobile drawer, toasts, loading skeletons, an error boundary and a 404 page.

## Structure

```
src/
  app/(app)/…        routes; pages are Server Components that load data
  components/ui/     primitives (Button, Card, Dialog on native <dialog>, Popover, Field, Toast…)
  components/charts/ dependency-free SVG charts (donut, funnel, line, sparkline, score bars)
  components/<area>/ feature components; the interactive parts are Client Components
  lib/types.ts       domain model
  lib/mock-data.ts   seed data, fixed to a reference date so renders are deterministic
  lib/api.ts         data-access layer (server-only). Swap these bodies for real API calls
```

## Connecting a backend

Pages read data only through `src/lib/api.ts`. Replace each function body with a `fetch` to your service and keep the signatures. Writes (task completion, notes, pipeline moves, quick create) currently update local state and show a toast. Each one is a single handler to turn into a Server Action.

## Notes

- Fonts are self-hosted, so the app makes no third-party requests.
- The chart colours passed a colour-vision-deficiency check. Every chart also has visible labels or a table, so no information depends on colour alone.
- Accessibility: skip link, landmarks, labelled controls, `aria-current` navigation, keyboard-operable charts and pipeline, focus-visible styles and reduced-motion support.
