export interface QuestionExplanation {
  relationType?: string;      // مثال: أداة وعملها، أو علاقة عكسية، أو قانون مساحة
  rule?: string;              // القاعدة أو القانون المختصر
  steps: string[];            // خطوات الحل بالترتيب
  whyWrong?: string;          // لماذا استبعدنا الخيارات الأخرى / الفخ الشائع
  tip?: string;               // حيلة سرعة للامتحان
}

export interface ShortQuestion {
  id: string;
  section: "quantitative" | "verbal";
  category: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string | QuestionExplanation;
}
