import { REFERENCE_DATE } from "./mock-data";

// All formatting is locale-pinned (en-US) so server and client output match.
const LOCALE = "en-US";

const compactCurrency = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "USD",
  notation: "compact",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const fullCurrency = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const integer = new Intl.NumberFormat(LOCALE);

/** $128.7M, $1.28B, $640K */
export function formatMoney(value: number, { compact = true } = {}) {
  return compact ? compactCurrency.format(value) : fullCurrency.format(value);
}

export function formatNumber(value: number) {
  return integer.format(value);
}

/** 0.074 -> "7.4%"; signed adds a leading + for gains. */
export function formatPercent(value: number, { signed = false, digits = 1 } = {}) {
  const text = `${(Math.abs(value) * 100).toFixed(digits)}%`;
  if (!signed) return value < 0 ? `-${text}` : text;
  return value > 0 ? `+${text}` : value < 0 ? `−${text}` : text;
}

const dateFmt = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", year: "numeric" });
const shortDateFmt = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric" });
const timeFmt = new Intl.DateTimeFormat(LOCALE, { hour: "numeric", minute: "2-digit" });
const weekdayFmt = new Intl.DateTimeFormat(LOCALE, { weekday: "short" });

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatShortDate = (iso: string) => shortDateFmt.format(new Date(iso));
export const formatTime = (iso: string) => timeFmt.format(new Date(iso));
export const formatWeekday = (iso: string) => weekdayFmt.format(new Date(iso));

const MS_DAY = 86_400_000;

/** Whole days from the reference "today" to the given date (negative = past). */
export function daysFrom(iso: string) {
  const start = new Date(REFERENCE_DATE);
  start.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - start.getTime()) / MS_DAY);
}

export function formatRelativeDay(iso: string) {
  const d = daysFrom(iso);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  if (d > 1 && d < 7) return `In ${d} days`;
  if (d < -1 && d > -7) return `${-d} days ago`;
  return formatShortDate(iso);
}

/** "2h ago" style, relative to the reference time. */
export function formatAgo(iso: string) {
  const diff = new Date(REFERENCE_DATE).getTime() - new Date(iso).getTime();
  const hours = Math.round(diff / 3_600_000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days < 7 ? `${days}d ago` : formatShortDate(iso);
}

export function initials(name: string) {
  const parts = name.replace(/&/g, " ").split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function healthLabel(score: number): { label: string; tone: "success" | "warning" | "danger" } {
  if (score >= 4.5) return { label: "Excellent", tone: "success" };
  if (score >= 4) return { label: "Strong", tone: "success" };
  if (score >= 3.5) return { label: "Needs attention", tone: "warning" };
  return { label: "At risk", tone: "danger" };
}
