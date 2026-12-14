'use client';

import { CompanyNewsResult } from '@/types';
import NewsCard from './NewsCard';

interface Props {
  result: CompanyNewsResult;
  accentColor: string;
}

export default function CompanyNewsBlock({ result, accentColor }: Props) {
  const { company, news } = result;
  const hasNews = news.length > 0;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-50">
        <div
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: accentColor }}
        />
        <h3 className="text-sm font-semibold text-gray-700 truncate">{company.name}</h3>
        {hasNews && (
          <span
            className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
          >
            {news.length}건
          </span>
        )}
      </div>

      <div className="divide-y divide-gray-50">
        {hasNews ? (
          news.map((item, i) => <NewsCard key={i} item={item} />)
        ) : (
          <div className="px-4 py-5 text-center">
            <p className="text-xs text-gray-400">오늘 뉴스가 없습니다</p>
          </div>
        )}
      </div>
    </div>
  );
}
