export type QuizQuestion = {
  id: string;
  section: "quantitative" | "verbal";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type HomeworkQuestion = QuizQuestion & {
  week?: number;
  session?: number;
};

export type DailyQuiz = {
  date: string;
  slug: string;
  title: string;
  section: string;
  durationSec: number;
  questions: HomeworkQuestion[];
};
