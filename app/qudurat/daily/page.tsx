import { Suspense } from "react";
import DailyQuizClient from "./DailyQuizClient";
import type { DailyQuiz, HomeworkQuestion } from "./types";

export const dynamic = "force-dynamic";

const QUANT_BANK: Array<{
  section: "quantitative";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}> = [
  {
    section: "quantitative",
    prompt: "إذا كان سعر سلعة 240 ريالاً وخُفّضت بنسبة 25%، فما السعر بعد التخفيض؟",
    options: ["160", "170", "180", "200"],
    correctIndex: 2,
    explanation: "25% تعادل الربع (240 ÷ 4 = 60)، إذن 240 - 60 = 180 ريالاً.",
  },
  {
    section: "quantitative",
    prompt: "إذا كان 3س + 6 = 24، فما قيمة س؟",
    options: ["4", "6", "8", "10"],
    correctIndex: 1,
    explanation: "3س = 18، إذن س = 6.",
  },
  {
    section: "quantitative",
    prompt: "مستطيل طوله 12 سم وعرضه 5 سم، ما محيطه بالسنتيمتر؟",
    options: ["17", "24", "34", "60"],
    correctIndex: 2,
    explanation: "المحيط = 2 × (12 + 5) = 34 سم.",
  },
  {
    section: "quantitative",
    prompt: "قارن بين: القيمة الأولى (3/4) والقيمة الثانية (2/3). ما العبارة الصحيحة؟",
    options: ["القيمة الأولى أكبر", "القيمة الثانية أكبر", "القيمتان متساويتان", "المعطيات غير كافية"],
    correctIndex: 0,
    explanation: "3/4 = 0.75 و2/3 ≈ 0.67، إذن القيمة الأولى أكبر.",
  },
];

const VERBAL_BANK: Array<{
  section: "verbal";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}> = [
  {
    section: "verbal",
    prompt: "العلاقة في (كتاب : صفحات) تشبه:",
    options: ["شجرة : أوراق", "سيارة : شارع", "قلم : حبر", "بيت : جار"],
    correctIndex: 0,
    explanation: "علاقة جزء من كل.",
  },
  {
    section: "verbal",
    prompt: "المثابرة ...... العقبات، وتجعل الوصول إلى الهدف ......",
    options: ["تذلل - أقرب", "تعزز - أصعب", "تؤخر - مستحيلاً", "تضاعف - أبعد"],
    correctIndex: 0,
    explanation: "المثابرة تذلل العقبات وتقرّب الهدف.",
  },
  {
    section: "verbal",
    prompt: "الكلمة الشاذة من بين الكلمات التالية هي:",
    options: ["مصباح", "قلم", "دفتر", "مسطرة"],
    correctIndex: 0,
    explanation: "المصباح للإضاءة والبقية أدوات كتابة.",
  },
  {
    section: "verbal",
    prompt: "العلاقة في (طبيب : مستشفى) تشبه:",
    options: ["معلم : مدرسة", "طالب : واجب", "مريض : دواء", "مدير : توقيع"],
    correctIndex: 0,
    explanation: "علاقة شخص ومكان عمله.",
  },
];

function isValidIsoDate(value?: string): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function buildQuizForDay(dateKey: string): DailyQuiz {
  const dayNumber = Number(dateKey.split("-")[2] || 24);
  const questions: HomeworkQuestion[] = [
    ...QUANT_BANK.map((q, idx) => ({
      id: `q${idx + 1}`,
      week: Math.floor((dayNumber - 1) / 7) + 1,
      session: ((dayNumber - 1) % 7) + 1,
      ...q,
    })),
    ...VERBAL_BANK.map((q, idx) => ({
      id: `q${idx + 5}`,
      week: Math.floor((dayNumber - 1) / 7) + 1,
      session: ((dayNumber - 1) % 7) + 1,
      ...q,
    })),
  ];

  return {
    date: dateKey,
    slug: `day-${dateKey}`,
    title: `اختبار قدرات قصير — ${dateKey}`,
    section: "mixed",
    durationSec: 600,
    questions,
  };
}

export default async function DailyQuduratPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const resolvedParams = await searchParams;
  const activeDay = isValidIsoDate(resolvedParams?.day)
    ? resolvedParams.day
    : "2026-12-24";

  const quiz = buildQuizForDay(activeDay);

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <Suspense fallback={<div className="p-6 text-center">جاري تحميل الاختبار...</div>}>
          <DailyQuizClient quiz={quiz} day={activeDay} />
        </Suspense>
      </div>
    </main>
  );
}
