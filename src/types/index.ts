export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  description?: string;
}

export interface Company {
  name: string;
  searchName: string;
}

export interface Manager {
  id: string;
  name: string;
  color: string;
  companies: Company[];
}

export interface CompanyNewsResult {
  company: Company;
  news: NewsItem[];
  error?: string;
}

export interface ManagerNewsResult {
  managerId: string;
  date: string;
  companies: CompanyNewsResult[];
}

export interface KakaoToken {
  managerId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}
