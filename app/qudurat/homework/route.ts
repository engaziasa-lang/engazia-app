import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

interface HomeworkQuestion {
  id: string;
  week: number;
  session: number;
  category: string;
}

export async function GET() {
  const dir = path.join(process.cwd(), "app/qudurat/data/homework");

  try {
    const files = await fs.readdir(dir);
    const sessions = await Promise.all(
      files
        .filter((f) => /^w(\d+)-s(\d+)\.json$/i.test(f))
        .map(async (file) => {
          const match = file.match(/^w(\d+)-s(\d+)\.json$/i)!;
          const week = Number(match[1]);
          const session = Number(match[2]);
          const raw = await fs.readFile(path.join(dir, file), "utf8");
          const questions = JSON.parse(raw) as HomeworkQuestion[];

          return {
            id: `w${week}-s${session}`,
            week,
            session,
            title: `الواجب رقم ${session} (كمي ولفظي)`,
            questionCount: Array.isArray(questions) ? questions.length : 0,
            path: `/qudurat/homework/${week}/${session}`,
          };
        })
    );

    sessions.sort((a, b) => a.week - b.week || a.session - b.session);
    return NextResponse.json({ sessions });
  } catch {
    return NextResponse.json({ sessions: [] });
  }
}
