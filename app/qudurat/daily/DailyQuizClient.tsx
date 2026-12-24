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
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setCurrentIndex(0);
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
  const currentQuestion = quiz.questions[currentIndex] ?? quiz.questions[0];
  const answeredCount = Object.keys(answers).length;
  const score = quiz.questions.reduce((acc, q) => {
    return answers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
    setCurrentIndex(0);
    setSecondsLeft(durationSec);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* شريط العنوان والمؤقت (مناسب للجوال) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="shrink-0 rounded-xl bg-slate-100 px-3.5 py-2 font-mono text-base font-bold text-slate-900 sm:text-lg">
              {formatTimer(secondsLeft)}
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                اختبار قدرات قصير — {day}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                السؤال {currentIndex + 1} من {totalQuestions} | تمت الإجابة: {answeredCount} | المدة: 10 دقائق
              </p>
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
              onClick={() => setSubmitted(true)}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 sm:px-5 sm:text-sm"
            >
              اعتماد النتيجة
            </button>
          </div>
        </div>

        {/* أرقام الأسئلة للتنقل السريع بين كل سؤال على حدة */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {quiz.questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = answers[q.id] !== undefined;
            const isCorrect = submitted && answers[q.id] === q.correctIndex;
            const isWrong = submitted && isAnswered && answers[q.id] !== q.correctIndex;

            let cls = "border-slate-200 bg-slate-50 text-slate-700";
            if (isCorrect) cls = "border-emerald-600 bg-emerald-600 text-white";
            else if (isWrong) cls = "border-rose-600 bg-rose-600 text-white";
            else if (isCurrent) cls = "border-slate-900 bg-slate-900 text-white";
            else if (isAnswered) cls = "border-emerald-300 bg-emerald-50 text-emerald-900";

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-9 w-9 rounded-lg border text-xs font-bold transition ${cls}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* بطاقة السؤال الحالي (كل سؤال على حدة) */}
      {currentQuestion && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-500">
            <span>السؤال {currentIndex + 1}</span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
              {currentQuestion.section === "quantitative" ? "كمي" : "لفظي"}
            </span>
          </div>

          <h2 className="mb-4 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
            {currentQuestion.prompt}
          </h2>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {currentQuestion.options.map((opt, optIdx) => {
              const chosen = answers[currentQuestion.id];
              const isChosen = chosen === optIdx;
              const isCorrect = submitted && optIdx === currentQuestion.correctIndex;
              const isWrongChosen = submitted && isChosen && optIdx !== currentQuestion.correctIndex;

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
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }))
                  }
                  className={`min-h-[48px] rounded-xl border px-4 py-3 text-right text-sm transition ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {submitted && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
              <span className="font-bold text-slate-900">الشرح: </span>
              {currentQuestion.explanation}
            </div>
          )}

          {/* أزرار التنقل بين الأسئلة */}
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 sm:flex-initial"
            >
              السابق
            </button>

            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                className="flex-1 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 sm:flex-initial"
              >
                التالي
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="flex-1 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 sm:flex-initial"
              >
                إنهاء وعرض النتيجة
              </button>
            )}
          </div>
        </section>
      )}

      {/* النتيجة في الأسفل */}
      {submitted && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 shadow-sm">
          <div className="text-lg font-bold sm:text-xl">
            نتيجتك ({day}): {score} من {totalQuestions}
          </div>
          <p className="mt-1 text-sm text-emerald-800">
            يمكنك التنقل بين أرقام الأسئلة أعلاه لمراجعة الإجابات والشروحات.
          </p>
        </div>
      )}
    </div>
  );
}
