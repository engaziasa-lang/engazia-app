"use client";

import { useEffect, useState } from "react";

interface VipQuestion {
  id: string;
  week: number;
  session: number;
  category: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export default function PresenterPage() {
  const [questions, setQuestions] = useState<VipQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [fontSize, setFontSize] = useState(24);
  const [darkMode, setDarkMode] = useState(false);

  const [weekFilter, setWeekFilter] = useState<string>("");
  const [sessionFilter, setSessionFilter] = useState<string>("");

  useEffect(() => {
    async function loadQuestions() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (weekFilter) params.set("week", weekFilter);
        if (sessionFilter) params.set("session", sessionFilter);

        const res = await fetch(`/api/vip/questions?${params.toString()}`, {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("تعذر تحميل الأسئلة من الخادم.");
        }

        const data = await res.json();
        setQuestions(Array.isArray(data.questions) ? data.questions : []);
        setIndex(0);
        setShowAnswer(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
      } finally {
        setLoading(false);
      }
    }

    loadQuestions();
  }, [weekFilter, sessionFilter]);

  const current = questions[index];

  const handleNext = () => {
    if (index < questions.length - 1) {
      setIndex((prev) => prev + 1);
      setShowAnswer(false);
    }
  };

  const handlePrev = () => {
    if (index > 0) {
      setIndex((prev) => prev - 1);
      setShowAnswer(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handleNext();
      if (e.key === "ArrowRight") handlePrev();
      if (e.key === " ") {
        e.preventDefault();
        setShowAnswer((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div
      dir="rtl"
      className={`min-h-screen p-6 transition-colors ${
        darkMode ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* شريط التحكم */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 shadow-sm border ${
            darkMode
              ? "bg-slate-800 border-slate-700"
              : "bg-white border-slate-200"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold">العارض الذكي - كليك قدرات</h1>
            <select
              value={weekFilter}
              onChange={(e) => setWeekFilter(e.target.value)}
              className="rounded-lg border px-3 py-1.5 text-sm text-slate-900 bg-white"
            >
              <option value="">كل الأسابيع</option>
              <option value="1">الأسبوع 1</option>
              <option value="2">الأسبوع 2</option>
              <option value="3">الأسبوع 3</option>
            </select>
            <select
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value)}
              className="rounded-lg border px-3 py-1.5 text-sm text-slate-900 bg-white"
            >
              <option value="">كل الحصص</option>
              <option value="1">الحصة 1</option>
              <option value="2">الحصة 2</option>
              <option value="3">الحصة 3</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFontSize((s) => Math.max(16, s - 2))}
              className="rounded-lg border px-3 py-1.5 text-sm font-bold hover:opacity-80"
            >
              A-
            </button>
            <button
              onClick={() => setFontSize((s) => Math.min(44, s + 2))}
              className="rounded-lg border px-3 py-1.5 text-sm font-bold hover:opacity-80"
            >
              A+
            </button>
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {darkMode ? "الوضع النهاري" : "الوضع الليلي"}
            </button>
          </div>
        </div>

        {/* منطقة العرض */}
        {loading && (
          <div className="py-20 text-center text-lg">جاري تحميل الأسئلة...</div>
        )}

        {!loading && error && (
          <div className="rounded-xl bg-red-100 p-6 text-center text-red-800">
            {error}
          </div>
        )}

        {!loading && !error && !current && (
          <div className="py-20 text-center text-lg">
            لا توجد أسئلة مطابقة للفلتر المختار.
          </div>
        )}

        {!loading && !error && current && (
          <div
            className={`rounded-3xl p-8 shadow-md border space-y-6 ${
              darkMode
                ? "bg-slate-800 border-slate-700"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between text-sm opacity-80">
              <span className="rounded-full bg-blue-100 px-4 py-1 font-semibold text-blue-800">
                {current.category}
              </span>
              <span>
                الأسبوع {current.week} • الحصة {current.session} | سؤال{" "}
                {index + 1} من {questions.length}
              </span>
            </div>

            <p className="font-bold leading-relaxed" style={{ fontSize }}>
              {current.text}
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {current.options.map((opt, i) => {
                const isCorrect = opt === current.correctAnswer;
                return (
                  <div
                    key={i}
                    className={`rounded-2xl border p-4 font-semibold transition-all ${
                      showAnswer && isCorrect
                        ? "border-emerald-500 bg-emerald-100 text-emerald-900"
                        : darkMode
                        ? "border-slate-600 bg-slate-700"
                        : "border-slate-200 bg-slate-50"
                    }`}
                    style={{ fontSize: Math.max(16, fontSize - 4) }}
                  >
                    {opt}
                  </div>
                );
              })}
            </div>

            {showAnswer && (
              <div
                className={`rounded-2xl border-r-4 border-emerald-500 p-5 leading-relaxed ${
                  darkMode
                    ? "bg-slate-700/60 text-slate-100"
                    : "bg-emerald-50 text-slate-800"
                }`}
                style={{ fontSize: Math.max(16, fontSize - 6) }}
              >
                <div className="mb-1 font-bold text-emerald-600">
                  الإجابة الصحيحة: {current.correctAnswer}
                </div>
                <p>{current.explanation}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <button
                onClick={handlePrev}
                disabled={index === 0}
                className="rounded-xl border px-6 py-3 font-bold disabled:opacity-40"
              >
                السابق
              </button>

              <button
                onClick={() => setShowAnswer((prev) => !prev)}
                className="rounded-xl bg-emerald-600 px-8 py-3 font-bold text-white hover:bg-emerald-700"
              >
                {showAnswer ? "إخفاء الإجابة والشرح" : "إظهار الإجابة والشرح"}
              </button>

              <button
                onClick={handleNext}
                disabled={index === questions.length - 1}
                className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-40"
              >
                التالي
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
