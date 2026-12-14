import { NextRequest, NextResponse } from 'next/server';
import { managers } from '@/lib/companies';
import { fetchManagerNews } from '@/lib/news';

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const managerId = req.nextUrl.searchParams.get('manager');

  const manager = managers.find((m) => m.id === managerId);
  if (!manager) {
    return NextResponse.json({ error: 'Manager not found' }, { status: 404 });
  }

  const companies = await fetchManagerNews(manager.companies);

  return NextResponse.json(
    { managerId, companies },
    {
      headers: {
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=7200',
      },
    }
  );
}
