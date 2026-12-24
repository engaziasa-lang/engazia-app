import Link from "next/link";
import { SHORT_TEST_LIST } from "./data";

export default function ShortTestsIndexPage() {
  return (
    <main dir="rtl" className="mx-auto max-w-4xl space-y-6 p-6">
      <header className="rounded-2xl border bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">منصة الاختبارات القصيرة</h1>
        <p className="mt-1 text-sm text-slate-600">
          اختر اختباراً قصيراً للبدء بالحل ومتابعة نسبة الإنجاز والحلول التفصيلية.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {SHORT_TEST_LIST.map((test) => (
          <Link
            key={test.id}
            href={`/qudurat/short-tests/${test.id}`}
            className="rounded-2xl border bg-white p-5 transition hover:border-slate-400"
          >
            <h2 className="text-lg font-bold text-slate-900">{test.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{test.subtitle}</p>
            <p className="mt-3 text-xs font-medium text-slate-500">
              عدد الأسئلة: {test.questions.length}
            </p>
          </Link>
        ))}
      </section>
    </main>
  );
}
