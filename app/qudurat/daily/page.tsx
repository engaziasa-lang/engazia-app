import type { Metadata } from "next";
import DailyQuizRunner from "../components/DailyQuizRunner";
import { getDailyQuiz, getRiyadhDateISO } from "../lib/dailyQuizLoader";

interface DailyPageProps {
  searchParams: Promise<{ day?: string }>;
}

export async function generateMetadata({
  searchParams,
}: DailyPageProps): Promise<Metadata> {
  const params = await searchParams;
  const quiz = getDailyQuiz(params.day);

  return {
    title: `${quiz.title} | كليك قدرات`,
    description: `اختبار قدرات قصير (${quiz.questions.length} أسئلة) مع تصحيح فوري وشرح للحل.`,
    openGraph: {
      title: quiz.title,
      description: `اختبر سرعتك في ${quiz.questions.length} أسئلة وشارك نتيجتك في القروب.`,
    },
  };
}

export default async function DailyQuizPage({ searchParams }: DailyPageProps) {
  const params = await searchParams;
  const dateParam = params.day ?? getRiyadhDateISO();
  const quiz = getDailyQuiz(dateParam);

  return <DailyQuizRunner quiz={quiz} />;
}
