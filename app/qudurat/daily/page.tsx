import fs from "node:fs";
import path from "node:path";
import { Suspense } from "react";
import DailyQuizClient from "./DailyQuizClient";
import type { DailyQuiz } from "./types";

export const dynamic = "force-dynamic";

function loadQuizzesData(): Record<string, DailyQuiz> {
  const candidates = [
    path.join(process.cwd(), "2026-12.json"),
    path.join(process.cwd(), "data", "2026-12.json"),
    path.join(process.cwd(), "src", "data", "2026-12.json"),
    path.join(process.cwd(), "public", "data", "2026-12.json"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const raw = fs.readFileSync(candidate, "utf-8");
      return JSON.parse(raw) as Record<string, DailyQuiz>;
    }
  }

  return {};
}

function getDefaultDayKey(quizzes: Record<string, DailyQuiz>): string {
  const keys = Object.keys(quizzes).sort();
  if (keys.includes("2026-12-24")) return "2026-12-24";
  return keys[0] ?? "2026-12-24";
}

export default async function DailyQuduratPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const allQuizzes = loadQuizzesData();
  const resolvedParams = await searchParams;
  const requestedDay = resolvedParams?.day;
  const activeDay =
    requestedDay && allQuizzes[requestedDay]
      ? requestedDay
      : getDefaultDayKey(allQuizzes);

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <Suspense fallback={<div className="p-6 text-center">جاري تحميل الاختبار...</div>}>
          <DailyQuizClient
            quizzes={allQuizzes}
            initialDay={activeDay}
            requestedDay={requestedDay}
          />
        </Suspense>
      </div>
    </main>
  );
}
