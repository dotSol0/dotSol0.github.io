import type { Item } from "./schema";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function parseMonth(v: string): { y: number; m: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(v);
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]) };
}

/**
 * The tenure line under a card, in the design's style:
 * "DEC 2025–PRESENT", "MAY–SEP 2026", "MAR 2025–JAN 2026", "2024".
 */
export function formatRange(item: Pick<Item, "startDate" | "endDate" | "current" | "dateLabel">): string {
  if (item.dateLabel.trim()) return item.dateLabel.trim();
  const start = parseMonth(item.startDate);
  const end = parseMonth(item.endDate);
  if (!start) return item.current ? "PRESENT" : "";
  const startText = `${MONTHS[start.m - 1]} ${start.y}`;
  if (item.current) return `${startText}–PRESENT`;
  if (!end) return startText;
  if (end.y === start.y) {
    if (end.m === start.m) return startText;
    return `${MONTHS[start.m - 1]}–${MONTHS[end.m - 1]} ${end.y}`;
  }
  return `${startText}–${MONTHS[end.m - 1]} ${end.y}`;
}

export function formatMonth(v: string): string {
  const p = parseMonth(v);
  return p ? `${MONTHS[p.m - 1]} ${p.y}` : "";
}

export function formatDay(v: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!match) return "";
  return `${MONTHS[Number(match[2]) - 1]} ${Number(match[3])}, ${match[1]}`;
}

export function slugify(text: string): string {
  return (
    text
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "untitled"
  );
}

export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const set = new Set(taken);
  if (!set.has(base)) return base;
  for (let n = 2; ; n++) {
    const candidate = `${base}-${n}`;
    if (!set.has(candidate)) return candidate;
  }
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/** Blank lines separate paragraphs; single newlines are kept as line breaks. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
