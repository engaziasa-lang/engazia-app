import { Suspense } from "react";
import DailyQuizClient from "./DailyQuizClient";
import type { DailyQuiz } from "./types";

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

const WEEKDAYS_AR = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const MONTHS_AR = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

function buildSchedule(): Record<string, DailyQuiz> {
  const start = new Date(Date.UTC(2026, 11, 24)); // 2026-12-24
  const map: Record<string, DailyQuiz> = {};

  for (let offset = 0; offset < 31; offset++) {
    const current = new Date(start.getTime() + offset * 86_400_000);
    const yyyy = current.getUTCFullYear();
    const mm = String(current.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(current.getUTCDate()).padStart(2, "0");
    const dateKey = `${yyyy}-${mm}-${dd}`;
    const weekday = WEEKDAYS_AR[current.getUTCDay()];
    const monthName = MONTHS_AR[current.getUTCMonth()];

    const questions = [
      ...QUANT_BANK.map((q, idx) => ({
        id: `q${idx + 1}`,
        ...q,
        prompt: offset === 0 ? q.prompt : `${q.prompt} (نموذج ${offset + 1})`,
      })),
      ...VERBAL_BANK.map((q, idx) => ({
        id: `q${idx + 5}`,
        ...q,
        prompt: offset === 0 ? q.prompt : `${q.prompt} (نموذج ${offset + 1})`,
      })),
    ];

    map[dateKey] = {
      date: dateKey,
      slug: `day-${dateKey}`,
      title: `اختبار قدرات قصير — ${weekday} ${current.getUTCDate()} ${monthName}`,
      section: "mixed",
      durationSec: 600,
      questions,
    };
  }

  return map;
}

const ALL_QUIZZES = buildSchedule();

export default async function DailyQuduratPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const resolvedParams = await searchParams;
  const requestedDay = resolvedParams?.day;
  const activeDay =
    requestedDay && ALL_QUIZZES[requestedDay] ? requestedDay : "2026-12-24";

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <Suspense fallback={<div className="p-6 text-center">جاري تحميل الاختبار...</div>}>
          <DailyQuizClient
            quizzes={ALL_QUIZZES}
            initialDay={activeDay}
            requestedDay={requestedDay}
          />
        </Suspense>
      </div>
    </main>
  );
}
