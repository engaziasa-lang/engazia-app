import Link from "next/link";
import { notFound } from "next/navigation";
import HomeworkRunner, {
  type HomeworkQuestion,
} from "@/app/qudurat/components/HomeworkRunner";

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
      <main
        dir="rtl"
        className="mx-auto min-h-screen w-full max-w-2xl overflow-x-hidden px-4 py-6 text-right sm:px-6"
      >
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            واجب الأسبوع {weekNum} — الجلسة {sessionNum}
          </h1>
          <p className="mt-3 text-sm text-gray-600">
            لم يتم نشر أسئلة هذا الواجب بعد.
          </p>
          <Link
            href="/qudurat/homework"
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white"
          >
            العودة إلى قائمة الواجبات
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="mx-auto min-h-screen w-full max-w-3xl space-y-5 overflow-x-hidden bg-gray-50/60 px-4 py-5 text-right sm:px-6 sm:py-8"
    >
      <header className="flex items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-gray-900 sm:text-2xl">
            واجب الأسبوع {weekNum} — الجلسة {sessionNum}
          </h1>
          <p className="text-xs text-gray-500 sm:text-sm">
            عدد الأسئلة: {questions.length} · حل كاختبار ثم استعرض الحلول التفصيلية
          </p>
        </div>
        <Link
          href="/qudurat/homework"
          className="shrink-0 rounded-xl border px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 sm:text-sm"
        >
          قائمة الواجبات
        </Link>
      </header>

      <HomeworkRunner
        week={weekNum}
        session={sessionNum}
        questions={questions}
      />
    </main>
  );
}
