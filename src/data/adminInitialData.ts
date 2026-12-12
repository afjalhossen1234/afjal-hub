import { ManagedUser, BuildQueueItem, PlatformReport, AuditLogItem, DownloadStatPoint } from '../types/admin';

export const INITIAL_MANAGED_USERS: ManagedUser[] = [
  {
    id: 'usr_101',
    fullName: 'Afjal Hossain',
    username: 'afjal_dev',
    email: 'afjal@hub.dev',
    role: 'admin',
    status: 'active',
    joinedDate: '2026-10-01',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    activityCount: 248,
    lastActive: 'Just now'
  },
  {
    id: 'usr_102',
    fullName: 'Tanvir Ahmed',
    username: 'tanvir_code',
    email: 'tanvir@gmail.com',
    role: 'developer',
    status: 'active',
    joinedDate: '2026-10-15',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    activityCount: 92,
    lastActive: '2 hours ago'
  },
  {
    id: 'usr_103',
    fullName: 'Sumaiya Rahman',
    username: 'sumaiya_r',
    email: 'sumaiya@tech.io',
    role: 'developer',
    status: 'active',
    joinedDate: '2026-11-02',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    activityCount: 64,
    lastActive: '5 hours ago'
  },
  {
    id: 'usr_104',
    fullName: 'Rakibul Islam',
    username: 'rakib_99',
    email: 'rakibul@outlook.com',
    role: 'user',
    status: 'suspended',
    joinedDate: '2026-11-10',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    deleteRequested: true,
    activityCount: 12,
    lastActive: '3 days ago'
  },
  {
    id: 'usr_105',
    fullName: 'Mehedi Hasan',
    username: 'mehedi_dev',
    email: 'mehedi@proton.me',
    role: 'user',
    status: 'active',
    joinedDate: '2026-11-12',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    activityCount: 38,
    lastActive: '1 day ago'
  }
];

export const INITIAL_BUILD_QUEUE: BuildQueueItem[] = [
  {
    id: 'bld_701',
    appName: 'Afjal Portfolio Mobile',
    packageName: 'com.afjalhub.portfolio',
    version: '1.2.0',
    sourceType: 'github',
    requestedBy: 'afjal_dev',
    requestedAt: '10 mins ago',
    status: 'building',
    progress: 75,
    branch: 'main',
    repoUrl: 'afjal-dev/afjal-portfolio-v3'
  },
  {
    id: 'bld_702',
    appName: 'Cyber Weather Radar',
    packageName: 'com.afjalhub.weatherradar',
    version: '1.0.1',
    sourceType: 'github',
    requestedBy: 'tanvir_code',
    requestedAt: '25 mins ago',
    status: 'completed',
    progress: 100,
    apkSize: '8.4 MB',
    downloadUrl: '#',
    branch: 'release/v1',
    repoUrl: 'afjal-dev/cyber-weather-radar'
  },
  {
    id: 'bld_703',
    appName: 'Crypto Ticker App',
    packageName: 'com.afjalhub.cryptoticker',
    version: '1.0.0',
    sourceType: 'html',
    requestedBy: 'sumaiya_r',
    requestedAt: '1 hour ago',
    status: 'completed',
    progress: 100,
    apkSize: '6.1 MB',
    downloadUrl: '#'
  },
  {
    id: 'bld_704',
    appName: 'Broken Web Script',
    packageName: 'com.broken.pkg',
    version: '0.9.0',
    sourceType: 'html',
    requestedBy: 'rakib_99',
    requestedAt: '3 hours ago',
    status: 'failed',
    progress: 45,
    errorLog: 'Gradle AAPT2 Error: malformed AndroidManifest.xml missing application label attribute.'
  }
];

export const INITIAL_REPORTS: PlatformReport[] = [
  {
    id: 'rep_001',
    type: 'app',
    targetTitle: 'PromptMaster AI Studio',
    reportedBy: 'user_user23',
    reason: 'Offline mode prompt variables occasionally crash on Android 12 tablets.',
    status: 'pending',
    createdAt: '2 hours ago',
    severity: 'medium'
  },
  {
    id: 'rep_002',
    type: 'website',
    targetTitle: '1Password',
    reportedBy: 'alex_cyber',
    reason: 'Login frame link redirected to desktop app installer instead of web vault.',
    status: 'investigating',
    createdAt: '5 hours ago',
    severity: 'low'
  },
  {
    id: 'rep_003',
    type: 'build_error',
    targetTitle: 'Build #bld_704 (Broken Web Script)',
    reportedBy: 'Build Worker 3',
    reason: 'AAPT2 XML compilation failed due to invalid package manifest declaration.',
    status: 'resolved',
    createdAt: '3 hours ago',
    severity: 'high'
  },
  {
    id: 'rep_004',
    type: 'user',
    targetTitle: 'User: rakib_99',
    reportedBy: 'Automated Shield Guard',
    reason: 'Spam compilation attempts with unauthorized APK injection scripts.',
    status: 'resolved',
    createdAt: '1 day ago',
    severity: 'critical'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'aud_1',
    adminName: 'Afjal Hossain (Super Admin)',
    action: 'Suspended Account',
    target: 'User: rakib_99',
    timestamp: '2026-11-17 03:15:20',
    ip: '103.145.22.8'
  },
  {
    id: 'aud_2',
    adminName: 'Afjal Hossain (Super Admin)',
    action: 'Approved App Release',
    target: 'Store App: CyberVault 2FA (v4.0.0)',
    timestamp: '2026-11-17 02:40:11',
    ip: '103.145.22.8'
  },
  {
    id: 'aud_3',
    adminName: 'Afjal Hossain (Super Admin)',
    action: 'Updated Website Status',
    target: 'Website: VirusTotal (Featured: TRUE)',
    timestamp: '2026-11-16 21:18:45',
    ip: '103.145.22.8'
  },
  {
    id: 'aud_4',
    adminName: 'Afjal Hossain (Super Admin)',
    action: 'Triggered Cloud Keystore Rotation',
    target: 'Android Keystore Pipeline #2',
    timestamp: '2026-11-16 18:05:00',
    ip: '103.145.22.8'
  }
];

export const DOWNLOAD_ANALYTICS_DATA: { daily: DownloadStatPoint[]; weekly: DownloadStatPoint[]; monthly: DownloadStatPoint[] } = {
  daily: [
    { date: 'Mon', count: 1240, uniqueUsers: 950 },
    { date: 'Tue', count: 1580, uniqueUsers: 1190 },
    { date: 'Wed', count: 1890, uniqueUsers: 1420 },
    { date: 'Thu', count: 2150, uniqueUsers: 1680 },
    { date: 'Fri', count: 2680, uniqueUsers: 2100 },
    { date: 'Sat', count: 3100, uniqueUsers: 2450 },
    { date: 'Sun', count: 3450, uniqueUsers: 2800 }
  ],
  weekly: [
    { date: 'Week 1', count: 12500, uniqueUsers: 9800 },
    { date: 'Week 2', count: 15400, uniqueUsers: 12100 },
    { date: 'Week 3', count: 18900, uniqueUsers: 14900 },
    { date: 'Week 4', count: 24200, uniqueUsers: 19500 }
  ],
  monthly: [
    { date: 'Jul', count: 42000, uniqueUsers: 31000 },
    { date: 'Aug', count: 56000, uniqueUsers: 42000 },
    { date: 'Sep', count: 78000, uniqueUsers: 59000 },
    { date: 'Oct', count: 112000, uniqueUsers: 84000 },
    { date: 'Nov', count: 154000, uniqueUsers: 118000 }
  ]
};
