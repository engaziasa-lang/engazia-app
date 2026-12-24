"use client";

import { useEffect, useState } from "react";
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

  // إعادة ضبط الاختبار والمؤقت عند تغير التاريخ في المسار
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(durationSec);
  }, [day, durationSec]);

  // عدّاد 10 دقائق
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

  const answeredCount = Object.keys(answers).length;
  const score = quiz.questions.reduce((acc, q) => {
    return answers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  return (
    <div className="space-y-6">
      {/* شريط العنوان والمؤقت — يعرض التاريخ المحدد في المسار فقط */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-slate-100 px-4 py-2 font-mono text-lg font-bold text-slate-800">
            {formatTimer(secondsLeft)}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              اختبار قدرات قصير — {day}
            </h1>
            <p className="text-sm text-slate-500">
              عدد الأسئلة: {quiz.questions.length} | تمت الإجابة: {answeredCount} | المدة: 10 دقائق
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
              setSecondsLeft(durationSec);
            }}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            إعادة بدء المؤقت
          </button>
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            اعتماد النتيجة
          </button>
        </div>
      </div>

      {/* نتيجة الاختبار */}
      {submitted && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
          <div className="text-lg font-bold">
            نتيجتك: {score} من {quiz.questions.length}
          </div>
          <p className="mt-1 text-sm text-emerald-800">
            يمكنك مراجعة الشروحات أسفل كل سؤال.
          </p>
        </div>
      )}

      {/* الأسئلة */}
      <div className="space-y-4">
        {quiz.questions.map((q, idx) => {
          const chosen = answers[q.id];
          return (
            <section
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                <span>السؤال {idx + 1}</span>
                <span>{q.section === "quantitative" ? "كمي" : "لفظي"}</span>
              </div>

              <h2 className="mb-4 text-base font-semibold text-slate-900">{q.prompt}</h2>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isChosen = chosen === optIdx;
                  const isCorrect = submitted && optIdx === q.correctIndex;
                  const isWrongChosen = submitted && isChosen && optIdx !== q.correctIndex;

                  let style = "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100";
                  if (isCorrect) {
                    style = "border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold";
                  } else if (isWrongChosen) {
                    style = "border-rose-500 bg-rose-50 text-rose-900";
                  } else if (isChosen) {
                    style = "border-slate-900 bg-slate-900 text-white";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`rounded-xl border px-4 py-3 text-right text-sm transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                  <span className="font-bold text-slate-900">الشرح: </span>
                  {q.explanation}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
