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

function getSessionTitle(session: number): string {
  const names: Record<number, string> = {
    1: "الحصة الأولى",
    2: "الحصة الثانية",
    3: "الحصة الثالثة",
    4: "الحصة الرابعة",
  };
  return names[session] ?? `الحصة رقم ${session}`;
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
            الواجب رقم {sessionNum} — {getSessionTitle(sessionNum)}
          </h1>
          <p className="mt-3 text-sm text-gray-600">
            لم يتم نشر أسئلة هذا الواجب بعد.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="mx-auto min-h-screen w-full max-w-3xl space-y-5 overflow-x-hidden bg-gray-50/60 px-4 py-5 text-right sm:px-6 sm:py-8"
    >
      <header className="rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
        <h1 className="text-lg font-bold text-gray-900 sm:text-2xl">
          الواجب رقم {sessionNum} — {getSessionTitle(sessionNum)}
        </h1>
        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
          عدد الأسئلة: {questions.length} · حل كاختبار ثم استعرض الحلول التفصيلية
        </p>
      </header>

      <HomeworkRunner
        week={weekNum}
        session={sessionNum}
        questions={questions}
      />
    </main>
  );
}
