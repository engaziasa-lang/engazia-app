import { Suspense } from "react";
import DailyQuizClient from "./DailyQuizClient";
import quizzesData from "@/data/2026-12.json";

export type QuizQuestion = {
  id: string;
  section: "quantitative" | "verbal";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type DailyQuiz = {
  date: string;
  slug: string;
  title: string;
  section: string;
  durationSec: number;
  questions: QuizQuestion[];
};

const ALL_QUIZZES = quizzesData as Record<string, DailyQuiz>;

function getDefaultDayKey(): string {
  const keys = Object.keys(ALL_QUIZZES).sort();
  if (keys.includes("2026-12-24")) return "2026-12-24";
  return keys[0] ?? "2026-12-24";
}

export default async function DailyQuduratPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const resolvedParams = await searchParams;
  const requestedDay = resolvedParams?.day;
  const activeDay =
    requestedDay && ALL_QUIZZES[requestedDay] ? requestedDay : getDefaultDayKey();

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <Suspense fallback={<div className="p-6 text-center">جاري تحميل الاختبار...</div>}>
          <DailyQuizClient
            quizzes={ALL_QUIZZES}
            initialDay={activeDay}
            requestedDay={requestedDay}
          />
        </Suspense>
      </div>
    </main>
  );
}
