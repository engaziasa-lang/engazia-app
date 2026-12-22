import HomeworkIndexClient, {
  type HomeworkSession,
} from "./HomeworkIndexClient";

import w1s1 from "@/app/qudurat/data/homework/w1-s1.json";
import w1s2 from "@/app/qudurat/data/homework/w1-s2.json";
import w1s3 from "@/app/qudurat/data/homework/w1-s3.json";

export const dynamic = "force-dynamic";

interface HomeworkQuestion {
  id: string;
}

function buildSessions(): HomeworkSession[] {
  const entries: Array<{
    week: number;
    session: number;
    data: unknown;
  }> = [
    { week: 1, session: 1, data: w1s1 },
    { week: 1, session: 2, data: w1s2 },
    { week: 1, session: 3, data: w1s3 },
  ];

  return entries
    .map(({ week, session, data }) => {
      const questions = Array.isArray(data) ? (data as HomeworkQuestion[]) : [];
      return {
        id: `w${week}-s${session}`,
        week,
        session,
        title: `الواجب رقم ${session} (كمي ولفظي)`,
        questionCount: questions.length,
        path: `/qudurat/homework/${week}/${session}`,
      };
    })
    .filter((item) => item.questionCount > 0)
    .sort((a, b) => a.week - b.week || a.session - b.session);
}

export default function HomeworkIndexPage() {
  const sessions = buildSessions();
  return <HomeworkIndexClient sessions={sessions} />;
}
