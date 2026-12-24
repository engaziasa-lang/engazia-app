import type { DailyQuiz } from "../data/daily/types";
import quiz20261224 from "../data/daily/2026-12-24.json";

const QUIZZES: Record<string, DailyQuiz> = {
  "2026-12-24": quiz20261224 as DailyQuiz,
};

export function getRiyadhDateISO(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "12";
  const d = parts.find((p) => p.type === "day")?.value ?? "24";
  return `${y}-${m}-${d}`;
}

export function getDailyQuiz(dateParam?: string): DailyQuiz {
  const target = dateParam && QUIZZES[dateParam] ? dateParam : getRiyadhDateISO();
  return QUIZZES[target] ?? (quiz20261224 as DailyQuiz);
}

export function listDailyQuizzes(): DailyQuiz[] {
  return Object.values(QUIZZES).sort((a, b) => b.date.localeCompare(a.date));
}
