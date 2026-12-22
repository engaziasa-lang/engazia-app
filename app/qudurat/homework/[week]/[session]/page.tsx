import Link from "next/link";
import { notFound } from "next/navigation";

export interface HomeworkQuestion {
  id: string;
  week: number;
  session: number;
  category: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

async function loadHomework(
  week: number,
  session: number
): Promise<HomeworkQuestion[] | null> {
  try {
    const mod = await import(
      `@/app/qudurat/data/homework/w${week}-s${session}.json`
    );
    return (mod.default ?? mod) as HomeworkQuestion[];
  } catch {
    return null;
  }
}

export default async function HomeworkSessionPage({
  params,
}: {
  params: Promise<{ week: string; session: string }>;
}) {
  const { week, session } = await params;
  const weekNum = Number(week);
  const sessionNum = Number(session);

  if (
    !Number.isInteger(weekNum) ||
    !Number.isInteger(sessionNum) ||
    weekNum < 1 ||
    sessionNum < 1
  ) {
    notFound();
  }

  const questions = await loadHomework(weekNum, sessionNum);

  if (!questions || questions.length === 0) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 p-6 text-right" dir="rtl">
        <h1 className="text-2xl font-bold text-gray-900">
          واجب الأسبوع {weekNum} — الجلسة {sessionNum}
        </h1>
        <p className="text-gray-600">
          لم يتم نشر أسئلة هذا الواجب بعد. أضف الملف{" "}
          <code className="rounded bg-gray-100 px-2 py-0.5 text-sm">
            app/qudurat/data/homework/w{weekNum}-s{sessionNum}.json
          </code>{" "}
          لتفعيل الرابط.
        </p>
        <Link
          href="/qudurat/homework"
          className="inline-block rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          العودة إلى فهرس الواجبات
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6 text-right" dir="rtl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            واجب الأسبوع {weekNum} — الجلسة {sessionNum}
          </h1>
          <p className="text-sm text-gray-500">عدد الأسئلة: {questions.length}</p>
        </div>
        <Link
          href="/qudurat/homework"
          className="rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          قائمة الواجبات
        </Link>
      </header>

      <section className="space-y-4">
        {questions.map((q, idx) => (
          <article
            key={q.id}
            className="rounded-xl border bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
              <span>{q.category}</span>
              <span>سؤال {idx + 1}</span>
            </div>
            <p className="font-medium text-gray-900">{q.text}</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {q.options.map((opt) => (
                <li
                  key={opt}
                  className="rounded-lg bg-gray-50 px-3 py-2 text-gray-800"
                >
                  {opt}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </main>
  );
}
