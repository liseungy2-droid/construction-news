'use client';

import { useState, useEffect, useCallback } from 'react';
import { managers } from '@/lib/companies';
import { CompanyNewsResult, Manager } from '@/types';
import CompanyNewsBlock from '@/components/CompanyNewsBlock';
import Link from 'next/link';

function LoadingGrid({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: Math.min(count, 6) }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden animate-pulse">
          <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gray-200" />
            <div className="h-4 bg-gray-200 rounded w-32" />
          </div>
          <div className="p-3 space-y-3">
            {[1, 2, 3].map((j) => (
              <div key={j} className="space-y-1.5">
                <div className="h-3.5 bg-gray-100 rounded w-full" />
                <div className="h-3.5 bg-gray-100 rounded w-3/4" />
                <div className="h-3 bg-gray-50 rounded w-24" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ManagerTab({
  manager,
  isActive,
  onClick,
}: {
  manager: Manager;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-shrink-0 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
        isActive
          ? 'text-white shadow-sm'
          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
      }`}
      style={isActive ? { backgroundColor: manager.color } : {}}
    >
      {manager.name}
      <span
        className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${
          isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-400'
        }`}
      >
        {manager.companies.length}
      </span>
    </button>
  );
}

export default function Home() {
  const [activeManagerId, setActiveManagerId] = useState(managers[0].id);
  const [newsData, setNewsData] = useState<Record<string, CompanyNewsResult[]>>({});
  const [loading, setLoading] = useState(false);
  const [lastFetched, setLastFetched] = useState<Record<string, number>>({});

  const activeManager = managers.find((m) => m.id === activeManagerId)!;

  const fetchNews = useCallback(
    async (managerId: string, force = false) => {
      const CACHE_TTL = 60 * 60 * 1000;
      const now = Date.now();
      if (!force && newsData[managerId] && now - (lastFetched[managerId] || 0) < CACHE_TTL) return;

      setLoading(true);
      try {
        const res = await fetch(`/api/news?manager=${managerId}`);
        const data = await res.json();
        setNewsData((prev) => ({ ...prev, [managerId]: data.companies }));
        setLastFetched((prev) => ({ ...prev, [managerId]: now }));
      } catch {
        console.error('Failed to fetch news');
      } finally {
        setLoading(false);
      }
    },
    [newsData, lastFetched]
  );

  useEffect(() => {
    fetchNews(activeManagerId);
  }, [activeManagerId, fetchNews]);

  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'short',
      })
    );
  }, []);

  const companies = newsData[activeManagerId] || [];
  const totalNewsCount = companies.reduce((sum, c) => sum + c.news.length, 0);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
              <div>
                <h1 className="text-sm font-bold text-gray-900 leading-none">건설사 뉴스 모니터</h1>
                <p className="text-xs text-gray-400 mt-0.5">유진기업 수주영업팀</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 hidden sm:block">{today}</span>
              <button
                onClick={() => fetchNews(activeManagerId, true)}
                disabled={loading}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
                title="새로고침"
              >
                <svg
                  className={`w-4 h-4 text-gray-500 ${loading ? 'animate-spin' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
              <Link
                href="/settings"
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="카카오 알림 설정"
              >
                <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Manager Tabs */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-2">
            {managers.map((manager) => (
              <ManagerTab
                key={manager.id}
                manager={manager}
                isActive={manager.id === activeManagerId}
                onClick={() => setActiveManagerId(manager.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: activeManager.color }} />
            <h2 className="text-base font-semibold text-gray-800">{activeManager.name}</h2>
            <span className="text-sm text-gray-400">담당 {activeManager.companies.length}개사</span>
          </div>
          {!loading && companies.length > 0 && (
            <span className="text-xs text-gray-400">총 {totalNewsCount}건</span>
          )}
        </div>

        {loading ? (
          <LoadingGrid count={activeManager.companies.length} />
        ) : companies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {companies.map((result, i) => (
              <CompanyNewsBlock key={i} result={result} accentColor={activeManager.color} />
            ))}
          </div>
        ) : null}
      </main>
    </div>
  );
}
