import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

export interface VipQuestion {
  id: string;
  week: number;
  session: number;
  category: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const DATA_FILE_PATH = path.join(
  process.cwd(),
  "app",
  "data",
  "vip-questions.json"
);

export async function GET(req: NextRequest) {
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf8");
    const questions = JSON.parse(raw) as VipQuestion[];

    const { searchParams } = new URL(req.url);
    const weekParam = searchParams.get("week");
    const sessionParam = searchParams.get("session");
    const categoryParam = searchParams.get("category");

    let filtered = questions;

    if (weekParam) {
      const weekNum = Number(weekParam);
      if (!Number.isNaN(weekNum)) {
        filtered = filtered.filter((q) => q.week === weekNum);
      }
    }

    if (sessionParam) {
      const sessionNum = Number(sessionParam);
      if (!Number.isNaN(sessionNum)) {
        filtered = filtered.filter((q) => q.session === sessionNum);
      }
    }

    if (categoryParam && categoryParam.trim() !== "") {
      filtered = filtered.filter((q) => q.category === categoryParam.trim());
    }

    return NextResponse.json({
      count: filtered.length,
      questions: filtered,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "تعذر قراءة ملف الأسئلة.";
    return NextResponse.json(
      { error: "خطأ في تحميل الأسئلة", details: message },
      { status: 500 }
    );
  }
}
