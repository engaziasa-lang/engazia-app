"use client";

import Link from "next/link";
import { useState } from "react";

interface HomeworkSession {
  id: string;
  week: number;
  session: number;
  title: string;
  questionCount: number;
  path: string;
}

const HOMEWORK_SESSIONS: HomeworkSession[] = [
  {
    id: "w1-s1",
    week: 1,
    session: 1,
    title: "واجب الأسبوع 1 — الجلسة 1 (كمي ولفظي)",
    questionCount: 20,
    path: "/qudurat/homework/1/1",
  },
];

export default function HomeworkIndexPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (item: HomeworkSession) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const fullUrl = `${origin}${item.path}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6 text-right" dir="rtl">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold text-gray-900">واجبات منصة كليك قدرات</h1>
        <p className="mt-1 text-sm text-gray-600">
          روابط مستقلة لكل واجب لإرسالها للطلاب ومراجعة التسليمات.
        </p>
      </header>

      <section className="grid gap-4">
        {HOMEWORK_SESSIONS.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm"
          >
            <div>
              <h2 className="font-semibold text-gray-900">{item.title}</h2>
              <p className="mt-1 text-xs text-gray-500">
                المسار: <code className="rounded bg-gray-100 px-1.5 py-0.5">{item.path}</code> ·{" "}
                {item.questionCount} أسئلة
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(item)}
                className="rounded-lg border px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {copiedId === item.id ? "تم النسخ ✓" : "نسخ الرابط"}
              </button>
              <Link
                href={item.path}
                className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                فتح الواجب
              </Link>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
