export interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  description: string;
  stars: number;
  forks: number;
  defaultBranch: string;
  language: string;
  updatedAt: string;
}

export interface BuildLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
}

export interface BuildHistoryItem {
  id: string;
  appName: string;
  packageName: string;
  version: string;
  sourceType: 'github' | 'html' | 'pwa' | 'web';
  status: 'completed' | 'failed' | 'building';
  apkSize?: string;
  date: string;
  downloadUrl?: string;
}

export interface GitHubReleaseAsset {
  id: number;
  name: string;
  sizeBytes: number;
  sizeFormatted: string;
  downloadUrl: string;
  downloadCount: number;
  arch?: string;
  isApk: boolean;
}

export interface GitHubReleaseItem {
  id: number;
  tagName: string;
  name: string;
  publishedAt: string;
  isPrerelease: boolean;
  body: string;
  assets: GitHubReleaseAsset[];
}

export interface GitHubStoreAppItem {
  id: string;
  repo: string;          // e.g. "sphinx02/AppStarter"
  owner: string;         // e.g. "sphinx02"
  name: string;          // e.g. "AppStarter"
  title: string;
  avatar: string;
  description: string;
  stars: number;
  forks: number;
  openIssues: number;
  language: string;
  platform: 'Android' | 'Linux' | 'Windows' | 'macOS' | 'Multi';
  category: 'Tools' | 'Privacy' | 'Media' | 'Productivity' | 'Utilities';
  trending: boolean;
  hotRelease: boolean;
  popular: boolean;
  latestVersion: string;
  releaseDate: string;
  githubUrl: string;
  releases: GitHubReleaseItem[];
}
