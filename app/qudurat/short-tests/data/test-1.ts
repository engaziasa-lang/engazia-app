import type { ShortTest } from "../types";

export const test1: ShortTest = {
  id: "1",
  title: "الاختبار القصير رقم 1",
  subtitle: "تدريب سريع مكثف • أجب عن الأسئلة ثم استعرض الحلول التفصيلية",
  questions: [
    {
      id: "st1-q1",
      section: "quantitative",
      category: "النسب المئوية",
      question: "إذا كان سعر منتج 200 ريالاً وطُبّق عليه خصم 10%، فما السعر النهائي؟",
      options: ["180", "190", "170", "160"],
      correctIndex: 0,
      explanation: "قيمة الخصم = 200 × 0.10 = 20 ريالاً، إذن السعر النهائي = 200 - 20 = 180.",
    },
    {
      id: "st1-q2",
      section: "quantitative",
      category: "الجبر والمعادلات",
      question: "إذا كان 2x + 4 = 14، فما قيمة x؟",
      options: ["5", "6", "7", "4"],
      correctIndex: 0,
      explanation: "اطرح 4 من الطرفين: 2x = 10، ثم اقسم على 2: x = 5.",
    },
    {
      id: "st1-q3",
      section: "verbal",
      category: "التناظر اللفظي",
      question: "العلاقة في (مفتاح : قفل) تشبه:",
      options: ["كلمة : سر", "كتاب : رف", "قلم : ورق", "باب : جدار"],
      correctIndex: 0,
      explanation: "المفتاح يفتح القفل، وكلمة السر تفتح أو تكشف المغلق.",
    },
  ],
};
