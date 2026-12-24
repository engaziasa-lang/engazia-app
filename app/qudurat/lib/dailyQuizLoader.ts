import type { DailyQuiz } from "../data/daily/types";
import quiz20261224 from "../data/daily/2026-12-24.json";

const QUIZZES: Record<string, DailyQuiz> = {
  "2026-12-24": quiz20261224 as DailyQuiz,
};

const FALLBACK_QUIZ = quiz20261224 as DailyQuiz;

export function getRiyadhDateISO(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "12";
  const day = parts.find((p) => p.type === "day")?.value ?? "24";

  return `${year}-${month}-${day}`;
}

export function getDailyQuiz(dateParam?: string): DailyQuiz {
  const normalizedParam = dateParam?.trim();

  if (normalizedParam && QUIZZES[normalizedParam]) {
    return QUIZZES[normalizedParam];
  }

  const riyadhToday = getRiyadhDateISO();
  if (QUIZZES[riyadhToday]) {
    return QUIZZES[riyadhToday];
  }

  return FALLBACK_QUIZ;
}

export function listDailyQuizzes(): DailyQuiz[] {
  return Object.values(QUIZZES).sort((a, b) => b.date.localeCompare(a.date));
}
