import { notFound } from "next/navigation";

interface PageProps {
  searchParams: Promise<{ day?: string }>;
}

export default async function DailyQuizPage({ searchParams }: PageProps) {
  const { day } = await searchParams;
  const targetDay = day ?? "2027-01-07";
  const monthKey = targetDay.slice(0, 7); // مثال: 2027-01

  let monthData: { quizzes?: Record<string, any> } | null = null;
  try {
    monthData = await import(`@/app/qudurat/data/daily/${monthKey}.json`);
  } catch {
    notFound();
  }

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
        {quiz.questions.map((q: any, i: number) => (
          <li key={q.id} className="rounded-lg border p-4 space-y-2">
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
