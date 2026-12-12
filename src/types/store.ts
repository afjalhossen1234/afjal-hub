export interface AppReview {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

export interface StoreApp {
  id: string;
  name: string;
  developer: string;
  category: string;
  icon: string;
  rating: number;
  downloads: string;
  size: string;
  version: string;
  updatedDate: string;
  summary: string;
  summaryBn?: string;
  description: string;
  screenshots: string[];
  features: string[];
  changelog: { version: string; date: string; notes: string[] }[];
  downloadUrl: string;
  featured?: boolean;
  popular?: boolean;
  recentlyAdded?: boolean;
}
