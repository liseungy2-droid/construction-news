import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForToken } from '@/lib/kakao';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://construction-news.vercel.app';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const managerId = req.nextUrl.searchParams.get('state');
  const error = req.nextUrl.searchParams.get('error');

  if (error || !code || !managerId) {
    return NextResponse.redirect(`${APP_URL}/settings?error=kakao_auth_failed`);
  }

  const token = await exchangeCodeForToken(code, managerId);

  if (!token) {
    return NextResponse.redirect(`${APP_URL}/settings?error=token_exchange_failed`);
  }

  return NextResponse.redirect(`${APP_URL}/settings?success=${managerId}`);
}
