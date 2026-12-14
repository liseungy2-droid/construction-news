import Parser from 'rss-parser';
import { Company, NewsItem, CompanyNewsResult } from '@/types';

const parser = new Parser({
  customFields: {
    item: ['source'],
  },
});

function parseDate(dateStr: string): Date {
  return new Date(dateStr);
}

function formatRelativeTime(dateStr: string): string {
  const date = parseDate(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffMinutes < 60) return `${diffMinutes}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '어제';
  return `${diffDays}일 전`;
}

function cleanTitle(title: string): string {
  return title.replace(/ - [^-]+$/, '').trim();
}

function extractSource(item: Parser.Item & { source?: string | { _: string; $: { url: string } } }): string {
  if (item.source) {
    if (typeof item.source === 'string') return item.source;
    if (typeof item.source === 'object' && '_' in item.source) return item.source._;
  }
  if (item.creator) return item.creator;
  const titleMatch = typeof item.title === 'string' ? item.title.match(/ - ([^-]+)$/) : null;
  return titleMatch ? titleMatch[1].trim() : '뉴스';
}

async function fetchGoogleNews(searchName: string, maxItems = 5): Promise<NewsItem[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(searchName)}&hl=ko&gl=KR&ceid=KR:ko`;

  try {
    const feed = await parser.parseURL(url);
    const items = feed.items.slice(0, maxItems);

    return items.map((item) => ({
      title: cleanTitle(item.title || ''),
      link: item.link || '',
      pubDate: item.pubDate || '',
      source: extractSource(item as Parser.Item & { source?: string | { _: string; $: { url: string } } }),
      description: item.contentSnippet?.substring(0, 100),
    }));
  } catch {
    return [];
  }
}

export async function fetchCompanyNews(company: Company): Promise<CompanyNewsResult> {
  const news = await fetchGoogleNews(company.searchName);
  return { company, news };
}

export async function fetchManagerNews(companies: Company[]): Promise<CompanyNewsResult[]> {
  const BATCH_SIZE = 8;
  const results: CompanyNewsResult[] = [];

  for (let i = 0; i < companies.length; i += BATCH_SIZE) {
    const batch = companies.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(batch.map(fetchCompanyNews));
    results.push(...batchResults);
  }

  return results;
}

export { formatRelativeTime };
