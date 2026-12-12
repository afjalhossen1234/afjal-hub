import { WebsiteItem } from './website';
import { StoreApp } from './store';
import { DevToolItem } from '../data/devtoolsData';
import { BuildHistoryItem } from './devtools';

export type AdminRole = 'superadmin' | 'admin' | 'moderator';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  username: string;
  role: AdminRole;
  avatar: string;
  lastLogin: string;
}

export interface ManagedUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: 'user' | 'developer' | 'moderator' | 'admin';
  status: 'active' | 'suspended';
  joinedDate: string;
  avatarUrl: string;
  deleteRequested?: boolean;
  activityCount: number;
  lastActive: string;
}

export interface BuildQueueItem {
  id: string;
  appName: string;
  packageName: string;
  version: string;
  sourceType: 'github' | 'html' | 'pwa' | 'web';
  requestedBy: string;
  requestedAt: string;
  status: 'queued' | 'building' | 'completed' | 'failed';
  progress: number;
  apkSize?: string;
  errorLog?: string;
  downloadUrl?: string;
  branch?: string;
  repoUrl?: string;
}

export interface PlatformReport {
  id: string;
  type: 'user' | 'app' | 'website' | 'build_error';
  targetTitle: string;
  reportedBy: string;
  reason: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  createdAt: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface AuditLogItem {
  id: string;
  adminName: string;
  action: string;
  target: string;
  timestamp: string;
  ip: string;
}

export interface DownloadStatPoint {
  date: string;
  count: number;
  uniqueUsers: number;
}
