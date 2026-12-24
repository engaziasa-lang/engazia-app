"use client";

import { useEffect, useMemo, useState } from "react";
import type { DailyQuiz } from "../data/daily/types";

interface Props {
  quiz: DailyQuiz;
}

export default function DailyQuizRunner({ quiz }: Props) {
  const storageKey = `qudurat_daily_${quiz.date}`;

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number>(quiz.durationSec);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // استرجاع التقدم المحفوظ
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.answers) setAnswers(parsed.answers);
        if (typeof parsed.submitted === "boolean") setSubmitted(parsed.submitted);
        if (typeof parsed.timeLeft === "number") setTimeLeft(parsed.timeLeft);
      }
    } catch {
      // تجاهل أي خطأ في التخزين المحلي
    }
  }, [storageKey]);

  // حفظ التقدم تلقائياً
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ answers, submitted, timeLeft })
      );
    } catch {
      // تجاهل
    }
  }, [storageKey, answers, submitted, timeLeft]);

  // العدّاد التنازلي
  useEffect(() => {
    if (submitted) return;
    if (timeLeft <= 0) {
      setSubmitted(true);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, timeLeft]);

  const score = useMemo(() => {
    return quiz.questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [answers, quiz.questions]);

  const total = quiz.questions.length;
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleCopyResult = async () => {
    const text = `نتيجتي في ${quiz.title}: ${score}/${total} (${percent}%) ✅\n#كليك_قدرات`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setAnswers({});
    setTimeLeft(quiz.durationSec);
    setSubmitted(false);
    localStorage.removeItem(storageKey);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4" dir="rtl">
      {/* الهيدر والمؤقت */}
      <div className="flex items-center justify-between rounded-2xl border bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-bold text-slate-900">{quiz.title}</h1>
          <p className="text-sm text-slate-500">
            عدد الأسئلة: {total} | تمت الإجابة: {Object.keys(answers).length}
          </p>
        </div>
        {!submitted ? (
          <div className="rounded-xl bg-slate-100 px-3 py-2 font-mono text-base font-bold text-slate-800">
            {formatTime(timeLeft)}
          </div>
        ) : (
          <div className="rounded-xl bg-emerald-50 px-3 py-2 text-base font-bold text-emerald-700">
            {score}/{total} ({percent}%)
          </div>
        )}
      </div>

      {/* قائمة الأسئلة */}
      <div className="space-y-4">
        {quiz.questions.map((q, idx) => {
          const userAnswer = answers[q.id];
          const isCorrect = userAnswer === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-2xl border bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                  سؤال {idx + 1} • {q.section === "quantitative" ? "كمي" : "لفظي"}
                </span>
                {submitted && (
                  <span
                    className={`text-xs font-bold ${
                      isCorrect ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {isCorrect ? "إجابة صحيحة" : "إجابة غير صحيحة"}
                  </span>
                )}
              </div>

              <p className="text-base font-medium leading-relaxed text-slate-900">
                {q.prompt}
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const selected = userAnswer === optIdx;
                  const correctOpt = q.correctIndex === optIdx;

                  let style = "border-slate-200 hover:bg-slate-50";
                  if (!submitted && selected) {
                    style = "border-blue-600 bg-blue-50 text-blue-900";
                  } else if (submitted && correctOpt) {
                    style = "border-emerald-600 bg-emerald-50 text-emerald-900";
                  } else if (submitted && selected && !correctOpt) {
                    style = "border-rose-600 bg-rose-50 text-rose-900";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`rounded-xl border p-3 text-right text-sm font-medium transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                  <span className="font-bold">الحل: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* أزرار التحكم والنتيجة */}
      {!submitted ? (
        <button
          type="button"
          onClick={() => setSubmitted(true)}
          className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow hover:bg-blue-700"
        >
          تسليم الاختبار وعرض النتيجة
        </button>
      ) : (
        <div className="space-y-3 rounded-2xl border bg-white p-5 text-center shadow-sm">
          <p className="text-lg font-bold text-slate-900">
            أحسنت! نتيجتك {score} من {total} ({percent}%)
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={handleCopyResult}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              {copied ? "تم نسخ النتيجة ✓" : "نسخ نتيجتي للقروب"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              إعادة المحاولة
            </button>
          </div>
          <p className="pt-2 text-xs text-slate-500">
            تريد التدرب على 30 اختباراً محاكياً؟ تصفح باقات{" "}
            <span className="font-semibold text-blue-600">كليك قدرات</span>.
          </p>
        </div>
      )}
    </div>
  );
}
