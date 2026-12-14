import { KakaoToken } from '@/types';
import { saveKakaoToken, getKakaoToken } from './firebase';

const KAKAO_REST_API_KEY = process.env.KAKAO_REST_API_KEY!;
const KAKAO_REDIRECT_URI = process.env.KAKAO_REDIRECT_URI!;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://construction-news.vercel.app';

export function getKakaoAuthUrl(managerId: string): string {
  const params = new URLSearchParams({
    client_id: KAKAO_REST_API_KEY,
    redirect_uri: KAKAO_REDIRECT_URI,
    response_type: 'code',
    state: managerId,
  });
  return `https://kauth.kakao.com/oauth/authorize?${params}`;
}

export async function exchangeCodeForToken(code: string, managerId: string): Promise<KakaoToken | null> {
  const res = await fetch('https://kauth.kakao.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: KAKAO_REST_API_KEY,
      redirect_uri: KAKAO_REDIRECT_URI,
      code,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();

  const token: KakaoToken = {
    managerId,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };

  await saveKakaoToken(token);
  return token;
}

export async function refreshAccessToken(managerId: string): Promise<string | null> {
  const stored = await getKakaoToken(managerId);
  if (!stored) return null;

  if (Date.now() < stored.expiresAt - 5 * 60 * 1000) {
    return stored.accessToken;
  }

  const res = await fetch('https://kauth.kakao.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: KAKAO_REST_API_KEY,
      refresh_token: stored.refreshToken,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();

  const updated: KakaoToken = {
    ...stored,
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
    ...(data.refresh_token ? { refreshToken: data.refresh_token } : {}),
  };

  await saveKakaoToken(updated);
  return updated.accessToken;
}

export async function sendKakaoNotification(
  managerId: string,
  managerName: string,
  newsCount: number
): Promise<boolean> {
  const accessToken = await refreshAccessToken(managerId);
  if (!accessToken) return false;

  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  const managerUrl = `${APP_URL}/?manager=${encodeURIComponent(managerId)}`;

  const template = {
    object_type: 'feed',
    content: {
      title: `📰 오늘의 건설사 뉴스 — ${today}`,
      description: `${managerName} 담당 건설사 뉴스 ${newsCount}건이 업데이트되었습니다.`,
      image_url: `${APP_URL}/og-image.png`,
      link: { web_url: managerUrl, mobile_web_url: managerUrl },
    },
    buttons: [
      {
        title: '뉴스 보기',
        link: { web_url: managerUrl, mobile_web_url: managerUrl },
      },
    ],
  };

  const res = await fetch('https://kapi.kakao.com/v2/api/talk/memo/default/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ template_object: JSON.stringify(template) }),
  });

  return res.ok;
}
