export type CategoryId = 
  | 'all'
  | 'websites'
  | 'tools'
  | 'ai-tools'
  | 'security'
  | 'education'
  | 'games'
  | 'developer'
  | 'entertainment'
  | 'productivity';

export interface WebsiteItem {
  id: string;
  name: string;
  url: string;
  description: string;
  descriptionBn?: string;
  category: CategoryId;
  categoryLabel: string;
  categoryLabelBn?: string;
  logo: string; // URL or svg icon name
  badge?: 'Popular' | 'Featured' | 'New' | 'Top Rated' | 'AI Powered';
  rating: number; // e.g. 4.9
  visits: string; // e.g. '12.4M'
  allowsEmbed?: boolean; // whether can open in in-app frame preview
  tags: string[];
  featured?: boolean;
  recentlyAdded?: boolean;
}
