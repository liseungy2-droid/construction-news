'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { managers } from '@/lib/companies';
import Link from 'next/link';

function KakaoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 3C6.477 3 2 6.477 2 10.9c0 2.776 1.566 5.202 3.938 6.643L4.95 21l4.05-2.197C9.624 18.925 10.8 19 12 19c5.523 0 10-3.477 10-7.9C22 6.477 17.523 3 12 3z" />
    </svg>
  );
}

function SettingsContent() {
  const searchParams = useSearchParams();
  const successId = searchParams.get('success');
  const errorCode = searchParams.get('error');

  const [connectedManagers, setConnectedManagers] = useState<string[]>([]);
  const [checkingStatus, setCheckingStatus] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('kakao_connected');
    if (stored) {
      try {
        setConnectedManagers(JSON.parse(stored));
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (successId) {
      setConnectedManagers((prev) => {
        const updated = [...new Set([...prev, successId])];
        localStorage.setItem('kakao_connected', JSON.stringify(updated));
        return updated;
      });
    }
  }, [successId]);

  const handleKakaoAuth = (managerId: string) => {
    window.location.href = `/api/kakao/auth?manager=${managerId}`;
  };

  const isConnected = (managerId: string) => connectedManagers.includes(managerId);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 h-14">
            <Link href="/" className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <h1 className="text-sm font-bold text-gray-900 leading-none">카카오 알림 설정</h1>
              <p className="text-xs text-gray-400 mt-0.5">매일 아침 7시 뉴스 알림</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        {/* Success Banner */}
        {successId && (
          <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-sm text-green-700">
              <span className="font-medium">{managers.find((m) => m.id === successId)?.name}</span>
              의 카카오 알림이 연결되었습니다.
            </p>
          </div>
        )}

        {/* Error Banner */}
        {errorCode && (
          <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-red-700">카카오 연결에 실패했습니다. 다시 시도해주세요.</p>
          </div>
        )}

        {/* Info Card */}
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl px-4 py-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center flex-shrink-0 mt-0.5">
              <KakaoIcon />
            </div>
            <div>
              <p className="text-sm font-medium text-yellow-900">카카오톡 나에게 보내기</p>
              <p className="text-xs text-yellow-700 mt-1 leading-relaxed">
                각 담당자가 아래에서 본인 이름을 찾아 카카오 로그인을 하면, 매일 아침 7시에 담당 건설사 뉴스 알림을 본인 카카오톡으로 받을 수 있습니다.
              </p>
            </div>
          </div>
        </div>

        {/* Manager List */}
        <div className="space-y-3">
          {managers.map((manager) => {
            const connected = isConnected(manager.id);
            return (
              <div
                key={manager.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-4 flex items-center gap-4"
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                  style={{ backgroundColor: manager.color }}
                >
                  {manager.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{manager.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    담당 건설사 {manager.companies.length}개사
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {connected && (
                    <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      연결됨
                    </span>
                  )}
                  <button
                    onClick={() => handleKakaoAuth(manager.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      connected
                        ? 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        : 'bg-yellow-400 text-yellow-900 hover:bg-yellow-500'
                    }`}
                  >
                    <KakaoIcon />
                    {connected ? '재연결' : '카카오 로그인'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Setup Note */}
        <div className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-4">
          <p className="text-xs text-gray-500 font-medium mb-2">관리자 설정 필요</p>
          <ul className="text-xs text-gray-400 space-y-1.5 list-none">
            <li className="flex items-start gap-2">
              <span className="text-gray-300 mt-0.5">①</span>
              <span>카카오 Developers에서 앱 등록 후 <code className="bg-gray-100 px-1 rounded">KAKAO_REST_API_KEY</code> 환경변수 설정</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-300 mt-0.5">②</span>
              <span>리디렉션 URI를 <code className="bg-gray-100 px-1 rounded">/api/kakao/callback</code>으로 설정</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-300 mt-0.5">③</span>
              <span>Firebase 프로젝트 서비스 계정 키 설정</span>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <SettingsContent />
    </Suspense>
  );
}
