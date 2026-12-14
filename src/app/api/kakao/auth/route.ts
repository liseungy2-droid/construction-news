import { NextRequest, NextResponse } from 'next/server';
import { getKakaoAuthUrl } from '@/lib/kakao';

export async function GET(req: NextRequest) {
  const managerId = req.nextUrl.searchParams.get('manager');
  if (!managerId) {
    return NextResponse.json({ error: 'manager required' }, { status: 400 });
  }

  const url = getKakaoAuthUrl(managerId);
  return NextResponse.redirect(url);
}
