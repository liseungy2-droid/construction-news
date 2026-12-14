import { NextRequest, NextResponse } from 'next/server';
import { managers } from '@/lib/companies';
import { fetchManagerNews } from '@/lib/news';
import { getAllKakaoTokens } from '@/lib/firebase';
import { sendKakaoNotification } from '@/lib/kakao';

export const maxDuration = 300;

export async function GET(req: NextRequest) {
  const secret = req.headers.get('authorization');
  if (secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const tokens = await getAllKakaoTokens();
  const results: { managerId: string; notified: boolean; newsCount: number }[] = [];

  for (const token of tokens) {
    const manager = managers.find((m) => m.id === token.managerId);
    if (!manager) continue;

    const companyNews = await fetchManagerNews(manager.companies);
    const totalNews = companyNews.reduce((sum, c) => sum + c.news.length, 0);

    if (totalNews > 0) {
      const notified = await sendKakaoNotification(token.managerId, manager.name, totalNews);
      results.push({ managerId: token.managerId, notified, newsCount: totalNews });
    } else {
      results.push({ managerId: token.managerId, notified: false, newsCount: 0 });
    }
  }

  return NextResponse.json({ success: true, results });
}
