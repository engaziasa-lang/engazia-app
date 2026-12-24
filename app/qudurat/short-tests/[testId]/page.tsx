"use client";

import { useMemo, useState } from "react";
import { useParams, notFound } from "next/navigation";
import { SHORT_TESTS } from "../data";
import type { QuestionExplanation } from "../types";

function normalizeExplanation(
  explanation: string | QuestionExplanation
): QuestionExplanation {
  if (typeof explanation === "string") {
    return { steps: [explanation] };
  }
  return explanation;
}

export default function ShortTestPage() {
  const params = useParams<{ testId: string }>();
  const test = SHORT_TESTS[params.testId];

  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!test) {
    notFound();
  }

  const total = test.questions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPct = total ? Math.round((answeredCount / total) * 100) : 0;

  const score = useMemo(() => {
    return test.questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [answers, test.questions]);

  return (
    <main dir="rtl" className="mx-auto max-w-4xl space-y-5 p-6">
      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{test.title}</h1>
        <p className="mt-1 text-sm text-slate-600">
          عدد الأسئلة: {total} • {test.subtitle}
        </p>
      </section>

      <section className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">نسبة الإنجاز</p>
            <p className="text-lg font-bold text-slate-900">
              {answeredCount} / {total}
            </p>
          </div>
          <label className="flex min-w-[240px] max-w-md flex-1 flex-col gap-1 text-sm">
            <span className="text-slate-600">الاسم (اختياري)</span>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="اكتب اسمك الثلاثي"
              className="rounded-xl border px-3 py-2 text-slate-900 outline-none focus:border-slate-500"
            />
          </label>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-slate-900 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      <section className="space-y-4">
        {test.questions.map((q) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correctIndex;
          const exp = normalizeExplanation(q.explanation);

          return (
            <article
              key={q.id}
              className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                  {q.section === "quantitative" ? "كمي" : "لفظي"} - {q.category}
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900">{q.question}</h2>

              <div className="space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const active = selected === optIdx;
                  let stateClass = "border-slate-200 hover:bg-slate-50";
                  if (submitted) {
                    if (optIdx === q.correctIndex) {
                      stateClass = "border-emerald-500 bg-emerald-50";
                    } else if (active && !isCorrect) {
                      stateClass = "border-rose-500 bg-rose-50";
                    }
                  } else if (active) {
                    stateClass = "border-slate-900 bg-slate-50";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-right transition ${stateClass}`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm font-bold">
                        {optIdx + 1}
                      </span>
                      <span className="text-slate-800">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 text-sm text-slate-700">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <p className="font-bold text-slate-900">
                      {isCorrect ? "إجابة صحيحة ✓" : "إجابة غير صحيحة — الحل التفصيلي"}
                    </p>
                    {exp.relationType && (
                      <span className="rounded-full border bg-white px-3 py-0.5 text-xs font-medium text-slate-700">
                        {exp.relationType}
                      </span>
                    )}
                  </div>

                  {exp.rule && (
                    <p className="rounded-xl border border-slate-100 bg-white p-3 font-medium text-slate-900">
                      القاعدة: {exp.rule}
                    </p>
                  )}

                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-500">خطوات الحل:</p>
                    <ol className="list-decimal space-y-1 pr-5">
                      {exp.steps.map((step, sIdx) => (
                        <li key={sIdx}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  {exp.whyWrong && (
                    <p className="rounded-xl border border-amber-200/70 bg-amber-50/80 p-3 text-amber-950">
                      <span className="font-bold">لماذا استبعدنا البقية؟ </span>
                      {exp.whyWrong}
                    </p>
                  )}

                  {exp.tip && (
                    <p className="text-xs font-medium text-emerald-800">
                      💡 نصيحة سريعة: {exp.tip}
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-6 shadow-sm">
        <div>
          {submitted ? (
            <p className="text-lg font-bold text-slate-900">
              النتيجة{studentName ? ` (${studentName})` : ""}: {score} من {total}
            </p>
          ) : (
            <p className="text-sm text-slate-600">
              اعتمد إجاباتك لعرض الدرجة والحلول التفصيلية.
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
          >
            اعتماد وعرض الحلول
          </button>
          {submitted && (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="rounded-xl border px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              إعادة المحاولة
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
