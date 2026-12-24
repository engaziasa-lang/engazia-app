import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface HomeworkQuestion {
  id: string;
  section: "quantitative" | "verbal";
  category: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface HomeworkItem {
  file: string;
  week: number;
  session: number;
  questions: HomeworkQuestion[];
}

// أضف ملفات الواجبات هنا بشكل ثابت بدلاً من fs.readdir / fs.readFile
const HOMEWORK_ITEMS: HomeworkItem[] = [];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const weekParam = searchParams.get("week");
  const sessionParam = searchParams.get("session");

  const weekFilter = weekParam ? Number(weekParam) : null;
  const sessionFilter = sessionParam ? Number(sessionParam) : null;

  if (
    (weekParam !== null && Number.isNaN(weekFilter)) ||
    (sessionParam !== null && Number.isNaN(sessionFilter))
  ) {
    return NextResponse.json(
      { error: "Invalid week or session parameter" },
      { status: 400 }
    );
  }

  const items = HOMEWORK_ITEMS.filter((item) => {
    if (weekFilter !== null && item.week !== weekFilter) return false;
    if (sessionFilter !== null && item.session !== sessionFilter) return false;
    return true;
  });

  return NextResponse.json({
    count: items.length,
    items,
  });
}
