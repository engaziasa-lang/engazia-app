import { notFound } from "next/navigation";

interface QuizQuestion {
  id: string;
  section: "quantitative" | "verbal";
  category: string;
  question: string;
  correctAnswer: string;
}

interface QuizDay {
  id: string;
  date: string;
  title: string;
  questions: QuizQuestion[];
}

interface MonthJson {
  quizzes?: Record<string, QuizDay>;
}

interface PageProps {
  searchParams: Promise<{ day?: string }>;
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export default async function DailyQuizPage({ searchParams }: PageProps) {
  const { day } = await searchParams;
  const targetDay = day && DATE_REGEX.test(day) ? day : "2026-12-24";
  const monthKey = targetDay.slice(0, 7);

  let monthModule: MonthJson | { default?: MonthJson } | null = null;
  try {
    monthModule = await import(`@/app/qudurat/data/daily/${monthKey}.json`);
  } catch {
    notFound();
  }

  const monthData =
    monthModule && "default" in monthModule && monthModule.default
      ? monthModule.default
      : (monthModule as MonthJson | null);

  const quiz = monthData?.quizzes?.[targetDay];
  if (!quiz) {
    notFound();
  }

  return (
    <main dir="rtl" className="mx-auto max-w-3xl space-y-6 p-6">
      <header className="space-y-1 border-b pb-4">
        <p className="text-sm text-gray-500">اليوم: {quiz.date}</p>
        <h1 className="text-2xl font-bold">{quiz.title}</h1>
      </header>

      <ol className="space-y-4">
        {quiz.questions.map((q, i) => (
          <li key={q.id} className="space-y-2 rounded-lg border p-4">
            <div className="text-xs text-gray-500">
              {i + 1}. {q.section === "quantitative" ? "كمي" : "لفظي"} — {q.category}
            </div>
            <p className="font-medium">{q.question}</p>
            <p className="text-sm text-emerald-700">الإجابة الصحيحة: {q.correctAnswer}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}
