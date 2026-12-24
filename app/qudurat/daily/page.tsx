import { Suspense } from "react";
import DailyQuizClient from "./DailyQuizClient";
import type { DailyQuiz, HomeworkQuestion } from "./types";

export const dynamic = "force-dynamic";

type QuestionTemplate = Omit<QuizQuestionBase, "id">;
type QuizQuestionBase = {
  id: string;
  section: "quantitative" | "verbal";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

const QUANT_TEMPLATES: QuestionTemplate[] = [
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
  {
    section: "quantitative",
    prompt: "إذا قطع شخص 180 كم في 3 ساعات، فما سرعته المتوسطة؟",
    options: ["50 كم/س", "55 كم/س", "60 كم/س", "65 كم/س"],
    correctIndex: 2,
    explanation: "السرعة = المسافة ÷ الزمن = 180 ÷ 3 = 60 كم/س.",
  },
  {
    section: "quantitative",
    prompt: "ما ناتج 15% من 200؟",
    options: ["20", "25", "30", "35"],
    correctIndex: 2,
    explanation: "15% × 200 = 30.",
  },
];

const VERBAL_TEMPLATES: QuestionTemplate[] = [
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
  {
    section: "verbal",
    prompt: "التأنّي ...... العثرات، بينما العجلة ...... الزلل.",
    options: ["يقلل - تزيد", "يزيد - تمنع", "يخفي - تحل", "يؤخر - تلغي"],
    correctIndex: 0,
    explanation: "التأنّي يقلل العثرات والعجلة تزيد الزلل.",
  },
  {
    section: "verbal",
    prompt: "العلاقة في (ميزان : وزن) تشبه:",
    options: ["ساعة : زمن", "خريطة : بحر", "مرآة : صوت", "هاتف : ورق"],
    correctIndex: 0,
    explanation: "علاقة أداة وما تقيسه.",
  },
];

function isValidIsoDate(value?: string): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function hashDateSeed(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function buildQuizForDay(dateKey: string): DailyQuiz {
  const seed = hashDateSeed(dateKey);
  const parts = dateKey.split("-").map((n) => Number.parseInt(n, 10));
  const dayNum = Number.isFinite(parts[2]) ? parts[2] : 24;

  const quantPick = Array.from({ length: 4 }, (_, i) => {
    const tpl = QUANT_TEMPLATES[(seed + i * 2) % QUANT_TEMPLATES.length];
    const factor = ((seed + i) % 3) + 1;
    const scaledPrompt =
      i === 0 && factor > 1
        ? `${tpl.prompt} (نموذج ${dateKey} - ${factor})`
        : tpl.prompt;

    return {
      id: `q-quant-${i + 1}`,
      section: tpl.section,
      prompt: scaledPrompt,
      options: [...tpl.options],
      correctIndex: tpl.correctIndex,
      explanation: tpl.explanation,
      week: Math.floor((dayNum - 1) / 7) + 1,
      session: ((dayNum - 1) % 7) + 1,
    } satisfies HomeworkQuestion;
  });

  const verbalPick = Array.from({ length: 4 }, (_, i) => {
    const tpl = VERBAL_TEMPLATES[(seed + i * 3) % VERBAL_TEMPLATES.length];
    return {
      id: `q-verbal-${i + 1}`,
      section: tpl.section,
      prompt: tpl.prompt,
      options: [...tpl.options],
      correctIndex: tpl.correctIndex,
      explanation: tpl.explanation,
      week: Math.floor((dayNum - 1) / 7) + 1,
      session: ((dayNum - 1) % 7) + 1,
    } satisfies HomeworkQuestion;
  });

  const questions = [...quantPick, ...verbalPick];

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
    <main dir="rtl" className="min-h-screen bg-slate-50 px-3 py-5 text-slate-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl">
        <Suspense fallback={<div className="p-6 text-center">جاري تحميل الاختبار...</div>}>
          <DailyQuizClient quiz={quiz} day={activeDay} />
        </Suspense>
      </div>
    </main>
  );
}
