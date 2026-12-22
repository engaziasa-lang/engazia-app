"use client";

import { useMemo, useRef, useState } from "react";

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

interface GradeReport {
  label: string;
  badgeClass: string;
  cardClass: string;
  message: string;
  needsRetry: boolean;
}

function getGradeReport(score: number, total: number): GradeReport {
  const pct = total > 0 ? (score / total) * 100 : 0;

  if (pct >= 90) {
    return {
      label: "ممتاز",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
      cardClass: "border-emerald-200 bg-emerald-50/70",
      message: "أداء رائع جداً! إتقانك للأسئلة ممتاز، استمر على هذا المستوى.",
      needsRetry: false,
    };
  }
  if (pct >= 80) {
    return {
      label: "جيد جداً",
      badgeClass: "bg-sky-100 text-sky-800 border-sky-300",
      cardClass: "border-sky-200 bg-sky-50/70",
      message: "مستوى قوي جداً، وبقليل من المراجعة تصل إلى الامتياز.",
      needsRetry: false,
    };
  }
  if (pct >= 70) {
    return {
      label: "جيد",
      badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
      cardClass: "border-amber-200 bg-amber-50/70",
      message: "بداية جيدة، ننصحك بقراءة التفسيرات وإعادة حل الواجب لرفع درجتك.",
      needsRetry: true,
    };
  }
  if (pct >= 60) {
    return {
      label: "مقبول",
      badgeClass: "bg-orange-100 text-orange-800 border-orange-300",
      cardClass: "border-orange-200 bg-orange-50/70",
      message: "تحتاج إلى تركيز أكبر؛ راجع الحلول التفصيلية ثم جرّب المحاولة مرة أخرى.",
      needsRetry: true,
    };
  }
  return {
    label: "ضعيف",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
    cardClass: "border-rose-200 bg-rose-50/70",
    message: "لا تقلق؛ راجع شرح الحصة والتفسيرات أسفل كل سؤال وأعد المحاولة الآن.",
    needsRetry: true,
  };
}

const TEACHER_WHATSAPP = "966541313564";

export default function HomeworkRunner({
  week,
  session,
  questions,
}: {
  week: number;
  session: number;
  questions: HomeworkQuestion[];
}) {
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [attempt, setAttempt] = useState(1);
  const bottomResultRef = useRef<HTMLElement | null>(null);

  const answeredCount = useMemo(
    () => questions.filter((q) => Boolean(answers[q.id])).length,
    [answers, questions]
  );

  const score = useMemo(
    () =>
      questions.reduce(
        (acc, q) => (answers[q.id] === q.correctAnswer ? acc + 1 : acc),
        0
      ),
    [answers, questions]
  );

  const percentage = questions.length
    ? Math.round((score / questions.length) * 100)
    : 0;

  const report = getGradeReport(score, questions.length);

  const handleSelect = (questionId: string, option: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      bottomResultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setAttempt((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const whatsappUrl = useMemo(() => {
    const cleanName = studentName.trim() || "طالب (غير مسجل)";
    const text = [
      `نتيجة واجب منصة كليك قدرات`,
      `الاسم: ${cleanName}`,
      `الواجب: الواجب رقم ${session}`,
      `المحاولة: ${attempt}`,
      `الدرجة: ${score} من ${questions.length} (${percentage}%)`,
      `التقدير: ${report.label}`,
    ].join("\n");

    return `https://wa.me/${TEACHER_WHATSAPP}?text=${encodeURIComponent(text)}`;
  }, [studentName, session, attempt, score, questions.length, percentage, report.label]);

  const renderResultCard = (isBottom = false) => (
    <section
      ref={isBottom ? bottomResultRef : undefined}
      className={`rounded-2xl border-2 p-5 shadow-sm ${report.cardClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-gray-600">
            {isBottom ? "ملخص النتيجة النهائية" : "تقرير النتيجة"} — المحاولة رقم {attempt}
          </p>
          <h2 className="mt-1 flex items-baseline gap-2 text-2xl font-extrabold text-gray-900">
            <span dir="ltr">
              {score} / {questions.length}
            </span>
            <span dir="ltr" className="text-base font-bold text-gray-600">
              ({percentage}%)
            </span>
          </h2>
        </div>

        <span
          className={`rounded-full border px-4 py-1.5 text-sm font-bold ${report.badgeClass}`}
        >
          التقدير: {report.label}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-gray-800">
        {report.message}
      </p>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 sm:w-auto"
        >
          مشاركة النتيجة على واتساب (0541313564)
        </a>

        {report.needsRetry && (
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border-2 border-gray-900 bg-white px-5 py-2.5 text-sm font-bold text-gray-900 hover:bg-gray-50 sm:w-auto"
          >
            إعادة حل الواجب لتحسين الدرجة
          </button>
        )}
      </div>
    </section>
  );

  return (
    <div className="space-y-5" data-week={week}>
      {/* بطاقة بيانات الطالب والتقدم */}
      <section className="rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <label
              htmlFor="student-name"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-gray-700"
            >
              <span>الاسم</span>
              <span
                className="inline-block h-2 w-2 rounded-full bg-rose-600"
                aria-hidden="true"
              />
              <span className="text-[11px] font-normal text-gray-400">
                (اختياري)
              </span>
            </label>
            <input
              id="student-name"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="اكتب اسمك الثلاثي"
              disabled={submitted}
              className="min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none disabled:bg-gray-100"
            />
          </div>

          <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
            <span className="text-xs text-gray-500">نسبة الإنجاز</span>
            <span dir="ltr" className="text-sm font-bold text-gray-900">
              {answeredCount} / {questions.length}
            </span>
          </div>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{
              width: `${questions.length ? (answeredCount / questions.length) * 100 : 0}%`,
            }}
          />
        </div>
      </section>

      {/* تقرير النتيجة في الأعلى بعد التسليم */}
      {submitted && renderResultCard(false)}

      {/* قائمة الأسئلة */}
      <section className="space-y-4">
        {questions.map((q, idx) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correctAnswer;

          return (
            <article
              key={q.id}
              className="rounded-2xl border bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-700">
                  {q.category}
                </span>
                <span className="font-medium text-gray-500">
                  سؤال {idx + 1} من {questions.length}
                </span>
              </div>

              <p className="text-base font-bold leading-relaxed text-gray-900 sm:text-lg">
                {q.text}
              </p>

              <div className="mt-3.5 space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selected === opt;
                  const isRightOption = opt === q.correctAnswer;

                  let optionStyle =
                    "border-gray-200 bg-gray-50/80 text-gray-800 hover:border-blue-400 hover:bg-blue-50/40";

                  if (submitted) {
                    if (isRightOption) {
                      optionStyle =
                        "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                    } else if (isSelected && !isRightOption) {
                      optionStyle =
                        "border-rose-500 bg-rose-50 text-rose-950 font-semibold";
                    } else {
                      optionStyle = "border-gray-200 bg-gray-50 text-gray-500";
                    }
                  } else if (isSelected) {
                    optionStyle =
                      "border-blue-600 bg-blue-50 text-blue-950 font-semibold ring-1 ring-blue-600";
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, opt)}
                      className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-right text-sm leading-snug transition sm:text-base ${optionStyle}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-gray-700 ring-1 ring-gray-300">
                        {optIdx + 1}
                      </span>
                      <span className="break-words">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-4 rounded-xl border-r-4 p-4 text-sm ${
                    isCorrect
                      ? "border-emerald-600 bg-emerald-50/80 text-emerald-950"
                      : "border-rose-600 bg-rose-50/80 text-rose-950"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                    <span>
                      {isCorrect ? "إجابة صحيحة ✓" : "إجابة تحتاج مراجعة ✗"}
                    </span>
                    <span className="rounded-md bg-white/90 px-2.5 py-0.5 text-xs text-gray-800 ring-1 ring-gray-200">
                      الإجابة الصحيحة: {q.correctAnswer}
                    </span>
                  </div>

                  <p className="mt-2.5 whitespace-pre-line leading-relaxed text-gray-800">
                    {q.explanation}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* زر التسليم في الأسفل قبل الإرسال */}
      {!submitted && (
        <div className="sticky bottom-3 z-10 rounded-2xl border bg-white/95 p-3 shadow-lg backdrop-blur">
          <button
            type="button"
            onClick={handleSubmit}
            className="min-h-[48px] w-full rounded-xl bg-blue-600 px-6 py-3 text-base font-bold text-white hover:bg-blue-700"
          >
            تسليم الواجب وعرض النتيجة والحلول ({answeredCount}/{questions.length})
          </button>
        </div>
      )}

      {/* بطاقة النتيجة في الأسفل بعد الإرسال */}
      {submitted && renderResultCard(true)}
    </div>
  );
}
