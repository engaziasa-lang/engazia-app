"use client";

import Link from "next/link";
import { useState } from "react";

import w1s1 from "@/app/qudurat/data/homework/w1-s1.json";
import w1s2 from "@/app/qudurat/data/homework/w1-s2.json";
import w1s3 from "@/app/qudurat/data/homework/w1-s3.json";
import w1s4 from "@/app/qudurat/data/homework/w1-s4.json";
import w2s1 from "@/app/qudurat/data/homework/w2-s1.json";
import w2s2 from "@/app/qudurat/data/homework/w2-s2.json";
import w2s3 from "@/app/qudurat/data/homework/w2-s3.json";
import w2s4 from "@/app/qudurat/data/homework/w2-s4.json";
import w3s1 from "@/app/qudurat/data/homework/w3-s1.json";
import w3s2 from "@/app/qudurat/data/homework/w3-s2.json";
import w3s3 from "@/app/qudurat/data/homework/w3-s3.json";
import w3s4 from "@/app/qudurat/data/homework/w3-s4.json";
import w4s1 from "@/app/qudurat/data/homework/w4-s1.json";
import w4s2 from "@/app/qudurat/data/homework/w4-s2.json";
import w4s3 from "@/app/qudurat/data/homework/w4-s3.json";
import w4s4 from "@/app/qudurat/data/homework/w4-s4.json";
import w5s1 from "@/app/qudurat/data/homework/w5-s1.json";
import w5s2 from "@/app/qudurat/data/homework/w5-s2.json";
import w5s3 from "@/app/qudurat/data/homework/w5-s3.json";
import w5s4 from "@/app/qudurat/data/homework/w5-s4.json";
import w6s1 from "@/app/qudurat/data/homework/w6-s1.json";

interface HomeworkQuestion {
  id?: string;
  category?: string;
}

interface HomeworkSession {
  id: string;
  week: number;
  session: number;
  title: string;
  sessionLabel: string;
  categoriesSummary: string;
  questionCount: number;
  path: string;
}

function summarizeCategories(data: unknown): string {
  if (!Array.isArray(data)) return "";
  const buckets = new Set<string>();

  for (const item of data as HomeworkQuestion[]) {
    const cat = (item?.category ?? "").trim();
    if (cat.startsWith("كمي")) buckets.add("كمي");
    else if (cat.startsWith("لفظي")) buckets.add("لفظي");
    else if (cat) buckets.add(cat);
  }

  return Array.from(buckets).join(" و");
}

const RAW_SESSIONS: Array<{ week: number; session: number; data: unknown }> = [
  { week: 1, session: 1, data: w1s1 },
  { week: 1, session: 2, data: w1s2 },
  { week: 1, session: 3, data: w1s3 },
  { week: 1, session: 4, data: w1s4 },
  { week: 2, session: 1, data: w2s1 },
  { week: 2, session: 2, data: w2s2 },
  { week: 2, session: 3, data: w2s3 },
  { week: 2, session: 4, data: w2s4 },
  { week: 3, session: 1, data: w3s1 },
  { week: 3, session: 2, data: w3s2 },
  { week: 3, session: 3, data: w3s3 },
  { week: 3, session: 4, data: w3s4 },
  { week: 4, session: 1, data: w4s1 },
  { week: 4, session: 2, data: w4s2 },
  { week: 4, session: 3, data: w4s3 },
  { week: 4, session: 4, data: w4s4 },
  { week: 5, session: 1, data: w5s1 },
  { week: 5, session: 2, data: w5s2 },
  { week: 5, session: 3, data: w5s3 },
  { week: 5, session: 4, data: w5s4 },
  { week: 6, session: 1, data: w6s1 },
];

const HOMEWORK_SESSIONS: HomeworkSession[] = RAW_SESSIONS.map(
  ({ week, session, data }) => {
    const questionCount = Array.isArray(data) ? data.length : 0;
    const summary = summarizeCategories(data);

    return {
      id: `w${week}-s${session}`,
      week,
      session,
      sessionLabel: `الأسبوع ${week} · الحصة ${session}`,
      title: `واجب الحصة ${session} (${summary || "كمي ولفظي"})`,
      categoriesSummary: summary || "كمي ولفظي",
      questionCount,
      path: `/qudurat/homework/${week}/${session}`,
    };
  }
)
  .filter((item) => item.questionCount > 0)
  .sort((a, b) => a.week - b.week || a.session - b.session);

export default function HomeworkIndexPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (item: HomeworkSession) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    try {
      await navigator.clipboard.writeText(`${origin}${item.path}`);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <main
      dir="rtl"
      className="mx-auto min-h-screen w-full max-w-4xl space-y-6 overflow-x-hidden px-4 py-6 text-right sm:px-6"
    >
      <header className="border-b pb-4">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
          واجبات منصة كليك قدرات
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          روابط مستقلة لكل حصة لإرسالها للطلاب ومراجعة التسليمات.
        </p>
      </header>

      {HOMEWORK_SESSIONS.length === 0 ? (
        <p className="text-sm text-gray-500">لا توجد واجبات منشورة حالياً.</p>
      ) : (
        <section className="grid gap-4">
          {HOMEWORK_SESSIONS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {item.sessionLabel}
                  </span>
                  <span className="text-xs text-gray-500">
                    {item.categoriesSummary}
                  </span>
                </div>

                <h2 className="font-semibold text-gray-900">{item.title}</h2>

                <p className="text-xs text-gray-500">
                  المسار:{" "}
                  <code
                    dir="ltr"
                    className="inline-block rounded bg-gray-100 px-1.5 py-0.5 text-gray-800"
                  >
                    {item.path}
                  </code>{" "}
                  · {item.questionCount} أسئلة
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:w-auto"
                >
                  {copiedId === item.id ? "تم النسخ ✓" : "نسخ الرابط"}
                </button>
                <Link
                  href={item.path}
                  className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
                >
                  فتح الواجب
                </Link>
              </div>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
