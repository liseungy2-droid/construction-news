import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '건설사 뉴스 모니터 | 유진기업 수주영업팀',
  description: '담당 건설사 최신 뉴스를 한눈에',
  openGraph: {
    title: '건설사 뉴스 모니터',
    description: '담당 건설사 최신 뉴스를 한눈에',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full bg-[#F8FAFC]">{children}</body>
    </html>
  );
}
