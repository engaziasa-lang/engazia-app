import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'node:fs/promises';
import path from 'node:path';

export async function GET() {
  const cookieStore = await cookies();
  const vipToken = cookieStore.get('vip_session')?.value;

  if (!vipToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const filePath = path.join(process.cwd(), 'data', 'vip-questions.json');
  const raw = await fs.readFile(filePath, 'utf8');
  const questions = JSON.parse(raw);

  return NextResponse.json(questions);
}
