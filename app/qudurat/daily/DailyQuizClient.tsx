"use client";

import { useEffect, useRef, useState } from "react";
import type { DailyQuiz } from "./types";

type Props = {
  quiz: DailyQuiz;
  day: string;
};

const DEFAULT_DURATION_SEC = 600; // 10 دقائق

function formatTimer(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export default function DailyQuizClient({ quiz, day }: Props) {
  const durationSec = quiz.durationSec ?? DEFAULT_DURATION_SEC;

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(durationSec);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(durationSec);
  }, [day, durationSec]);

  useEffect(() => {
    if (submitted) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [submitted, day]);

  const totalQuestions = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;
  const score = quiz.questions.reduce((acc, q) => {
    return answers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 60);
  };

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(durationSec);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* شريط العنوان والمؤقت */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              dir="ltr"
              className="shrink-0 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 font-mono text-base font-bold text-emerald-800 sm:text-lg"
            >
              {formatTimer(secondsLeft)}
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                اختبار قدرات قصير
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm">
                <span
                  dir="ltr"
                  className="inline-block whitespace-nowrap rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-800"
                >
                  {day}
                </span>
                <span>•</span>
                <span>عدد الأسئلة: {totalQuestions}</span>
                <span>•</span>
                <span>تمت الإجابة: {answeredCount}</span>
                <span>•</span>
                <span>المدة: 10 دقائق</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <button
              type="button"
              onClick={resetQuiz}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:px-4 sm:text-sm"
            >
              إعادة بدء المؤقت
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 sm:px-5 sm:text-sm"
            >
              اعتماد النتيجة
            </button>
          </div>
        </div>
      </div>

      {/* جميع الأسئلة متتالية خلف بعضها */}
      <div className="space-y-4">
        {quiz.questions.map((q, idx) => {
          const chosen = answers[q.id];
          const isAnsweredCorrectly = submitted && chosen === q.correctIndex;
          const correctOptionText = q.options[q.correctIndex];

          return (
            <section
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
            >
              <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-500">
                <span>السؤال {idx + 1}</span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
                  {q.section === "quantitative" ? "كمي" : "لفظي"}
                </span>
              </div>

              <h2 className="mb-4 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
                {q.prompt}
              </h2>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isChosen = chosen === optIdx;
                  const isCorrect = submitted && optIdx === q.correctIndex;
                  const isWrongChosen = submitted && isChosen && optIdx !== q.correctIndex;

                  let style =
                    "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 active:scale-[0.99]";
                  if (isCorrect) {
                    style = "border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold";
                  } else if (isWrongChosen) {
                    style = "border-rose-500 bg-rose-50 text-rose-950";
                  } else if (isChosen) {
                    style = "border-slate-900 bg-slate-900 text-white";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`min-h-[48px] rounded-xl border px-4 py-3 text-right text-sm transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* شرح تفصيلي مميز باللون الأخضر بعد الاعتماد */}
              {submitted && (
                <div className="mt-4 rounded-2xl border-r-4 border-emerald-600 bg-gradient-to-l from-emerald-50/90 to-emerald-50/40 p-4 text-emerald-950 shadow-xs">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                      شرح الحل التفصيلي
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isAnsweredCorrectly
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-emerald-900/10 text-emerald-900"
                      }`}
                    >
                      {isAnsweredCorrectly ? "إجابة صحيحة" : "راجع الحل الصحيح"}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-emerald-900">
                    الإجابة الصحيحة: <span className="underline decoration-emerald-500">{correctOptionText}</span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-emerald-900/90">
                    {q.explanation}
                  </p>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* زر اعتماد النتيجة والنتيجة في الأسفل */}
      <div ref={resultRef} className="space-y-4 pt-2">
        {!submitted && (
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-2xl bg-emerald-600 px-5 py-3.5 text-base font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            اعتماد النتيجة وعرض الدرجة
          </button>
        )}

        {submitted && (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-950 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-lg font-bold sm:text-xl">
                نتيجتك: {score} من {totalQuestions}
              </div>
              <span
                dir="ltr"
                className="rounded-lg bg-emerald-600 px-3 py-1 font-mono text-xs font-bold text-white"
              >
                {day}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-emerald-800">
              تمت مراجعة جميع الأسئلة والشروحات الخضراء التفصيلية أعلاه.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
