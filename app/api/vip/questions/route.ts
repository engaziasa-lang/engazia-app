import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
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

async function isAuthorizedSubscriber(req: NextRequest): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("vip_session")?.value;
  const headerToken = req.headers.get("x-vip-token");
  const expectedToken = process.env.VIP_ACCESS_TOKEN;

  // في حال ضبط متغير بيئة VIP_ACCESS_TOKEN يتم التحقق منه بدقة
  if (expectedToken) {
    return (
      sessionCookie === expectedToken || headerToken === expectedToken
    );
  }

  // بديل مبدئي أثناء التطوير إذا لم يُضبط المتغير بعد
  return Boolean(sessionCookie && sessionCookie.length >= 6);
}

export async function GET(req: NextRequest) {
  try {
    const authorized = await isAuthorizedSubscriber(req);
    if (!authorized) {
      return NextResponse.json(
        { error: "غير مصرح لك بالوصول إلى قسم المشتركين (VIP)." },
        { status: 401 }
      );
    }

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
      error instanceof Error ? error.message : "تعذر قراءة أسئلة المشتركين.";
    return NextResponse.json(
      { error: "خطأ في تحميل الأسئلة", details: message },
      { status: 500 }
    );
  }
}
