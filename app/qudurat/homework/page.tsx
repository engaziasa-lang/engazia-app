"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface HomeworkSession {
  id: string;
  week: number;
  session: number;
  title: string;
  questionCount: number;
  path: string;
}

export default function HomeworkIndexPage() {
  const [sessions, setSessions] = useState<HomeworkSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/qudurat/homework")
      .then((res) => res.json())
      .then((data) => {
        if (active) setSessions(data.sessions ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
          تُحدَّث القائمة تلقائياً بمجرد رفع أي ملف `wX-sY.json` جديد.
        </p>
      </header>

      {loading ? (
        <p className="text-sm text-gray-500">جاري تحميل الواجبات...</p>
      ) : (
        <section className="grid gap-4">
          {sessions.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0">
                <h2 className="font-semibold text-gray-900">{item.title}</h2>
                <p className="mt-1 text-xs text-gray-500">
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
