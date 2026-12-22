import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface HomeworkQuestion {
  id: string;
  week: number;
  session: number;
  category: string;
}

export async function GET() {
  const candidateDirs = [
    path.join(process.cwd(), "app/qudurat/data/homework"),
    path.join(process.cwd(), "app/qudurat/homework"),
  ];

  for (const dir of candidateDirs) {
    try {
      const files = await fs.readdir(dir);
      const jsonFiles = files.filter((f) => /^w(\d+)-s(\d+)\.json$/i.test(f));

      if (jsonFiles.length === 0) {
        continue;
      }

      const sessions = await Promise.all(
        jsonFiles.map(async (file) => {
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
      // جرّب المسار التالي
    }
  }

  return NextResponse.json({ sessions: [] });
}
