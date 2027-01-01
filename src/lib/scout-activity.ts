import { activeQuestions, getModule, type Module } from "@/lib/curriculum/modules";

export type ActivityStamp = { scout_id: string; updated_at: string };

export type LessonProgressStamp = {
  scout_id: string;
  module_id: string;
  step: number;
  updated_at: string;
};

export type QuestionProgress = { question_id: string; answer: string };

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

function parseTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : ms;
}

/** Most recent timestamp across the given ISO strings. Invalid values are ignored. */
export function latestTimestamp(values: Array<string | null | undefined>): string | null {
  let latest: string | null = null;
  let latestMs = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    const ms = parseTime(value);
    if (ms === null || ms < latestMs) continue;
    latestMs = ms;
    latest = value!;
  }
  return latest;
}

/**
 * Last time this Scout saved workbook answers, code drafts, or lesson position.
 * Counselor review writes also bump responses.updated_at, matching the stored timestamps.
 */
export function lastActivityAt(
  scoutId: string,
  responses: ActivityStamp[],
  drafts: ActivityStamp[],
  progress: ActivityStamp[],
): string | null {
  return latestTimestamp([
    ...responses.filter((row) => row.scout_id === scoutId).map((row) => row.updated_at),
    ...drafts.filter((row) => row.scout_id === scoutId).map((row) => row.updated_at),
    ...progress.filter((row) => row.scout_id === scoutId).map((row) => row.updated_at),
  ]);
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function localDayDiff(later: Date, earlier: Date): number {
  return Math.round(
    (startOfLocalDay(later).getTime() - startOfLocalDay(earlier).getTime()) / 86_400_000,
  );
}

/** Friendly relative text in the viewer's local time zone. */
export function formatLastActive(iso: string | null | undefined, now: Date = new Date()): string {
  const ms = parseTime(iso);
  if (ms === null) return "Not started yet";
  const then = new Date(ms);
  const diffMs = now.getTime() - then.getTime();
  if (diffMs < MINUTE_MS) return "Just now";
  const minutes = Math.floor(diffMs / MINUTE_MS);
  if (minutes < 60) return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  const days = localDayDiff(now, then);
  if (days <= 0) {
    const hours = Math.max(1, Math.floor(diffMs / HOUR_MS));
    return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  }
  if (days === 1) return "Yesterday";
  const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  if (then.getFullYear() !== now.getFullYear()) options.year = "numeric";
  return then.toLocaleDateString(undefined, options);
}

/** Exact local date and time on a 12-hour clock, for hover/title text. */
export function formatExactLocal(iso: string): string {
  const ms = parseTime(iso);
  if (ms === null) return "";
  return new Date(ms).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function clampStep(step: number, lastIndex: number): number {
  if (!Number.isFinite(step) || lastIndex < 0) return 0;
  const n = Math.trunc(step);
  if (n < 0) return 0;
  if (n > lastIndex) return lastIndex;
  return n;
}

function modulePageCount(mod: Module, responses: QuestionProgress[]): number {
  return mod.lesson.length + activeQuestions(mod, responses).length + 1;
}

/**
 * Map a saved lesson_progress.step onto the module's lesson cards, then questions, then review.
 * Out-of-range steps clamp to the first or last page of that module.
 */
export function formatLessonPosition(
  moduleId: string,
  step: number,
  responses: QuestionProgress[] = [],
): string {
  const mod = getModule(moduleId);
  if (!mod) return "Unknown module";
  const questions = activeQuestions(mod, responses);
  const lastIndex = Math.max(0, modulePageCount(mod, responses) - 1);
  const clamped = clampStep(step, lastIndex);
  if (clamped < mod.lesson.length) {
    const card = mod.lesson[clamped]!;
    return `Module ${mod.number} · Page ${clamped + 1} of ${mod.lesson.length}: ${card.title}`;
  }
  const questionIndex = clamped - mod.lesson.length;
  if (questionIndex < questions.length) {
    return `Module ${mod.number} · Question ${questionIndex + 1} of ${questions.length}`;
  }
  return `Module ${mod.number} · Review`;
}

export function latestProgress(rows: LessonProgressStamp[]): LessonProgressStamp | null {
  let latest: LessonProgressStamp | null = null;
  let latestMs = Number.NEGATIVE_INFINITY;
  for (const row of rows) {
    const ms = parseTime(row.updated_at);
    if (ms === null || ms < latestMs) continue;
    latestMs = ms;
    latest = row;
  }
  return latest;
}

export function currentLessonLabel(
  progress: LessonProgressStamp[],
  responses: QuestionProgress[] = [],
): string {
  const latest = latestProgress(progress);
  if (!latest) return "Not started yet";
  return formatLessonPosition(latest.module_id, latest.step, responses);
}

export function progressForModule(
  progress: LessonProgressStamp[],
  moduleId: string,
): LessonProgressStamp | undefined {
  return progress.find((row) => row.module_id === moduleId);
}
