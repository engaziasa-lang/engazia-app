export type QuizSection = "quantitative" | "verbal" | "mixed";

export interface DailyQuestion {
  id: string;
  section: Exclude<QuizSection, "mixed">;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface DailyQuiz {
  date: string; // YYYY-MM-DD (Asia/Riyadh)
  slug: string; // مثال: day-2026-12-24
  title: string;
  section: QuizSection;
  durationSec: number; // مثال: 480 (8 دقائق)
  questions: DailyQuestion[];
}
