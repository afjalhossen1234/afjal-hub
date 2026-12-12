export interface UserProfile {
  id: string;
  fullName: string;
  username: string;
  email: string;
  bio: string;
  avatarUrl: string;
  joinedDate: string;
  isVerified: boolean;
  role: 'user' | 'developer' | 'vip';
  preferences: {
    language: 'bn' | 'en';
    theme: 'dark' | 'light';
    emailNotifications: boolean;
    browserPreference: 'external' | 'in-app';
  };
}

export interface ActivityHistoryItem {
  id: string;
  type: 'visit' | 'tool_use' | 'download' | 'bookmark';
  title: string;
  subtitle: string;
  timestamp: string;
  icon?: string;
  url?: string;
}
