import { StoreApp } from '../types/store';

export const STORE_APPS_DATA: StoreApp[] = [
  {
    id: 'afjal-hub-mobile',
    name: 'Afjal Hub Official App',
    developer: 'Afjal Hub Team',
    category: 'Productivity',
    icon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    rating: 4.9,
    downloads: '154K',
    size: '12.4 MB',
    version: '2.4.0',
    updatedDate: 'Nov 14, 2026',
    summary: 'The ultimate mobile companion for Afjal Hub with offline bookmarks and instant tool launcher.',
    summaryBn: 'আফজাল হাবের অফিসিয়াল মোবাইল অ্যাপ — অফলাইন বুকমার্ক ও ইনস্ট্যান্ট টুলস লঞ্চার সহ।',
    description: 'Access the entire universe of web tools, AI portals, developer utilities, and bookmark synchronizer straight from your Android device. Features ultra-fast cached browsing, biometric app lock, and dark neon interface.',
    screenshots: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80'
    ],
    features: [
      'Universal search across 10,000+ online tools',
      'One-tap APK compilation status monitor',
      'Encrypted cloud sync for bookmarked services',
      'Built-in secure lightweight sandboxed browser',
      'Zero invasive tracking or background battery drain'
    ],
    changelog: [
      { version: '2.4.0', date: '2026-11-14', notes: ['Added AI prompt generator shortcut', 'Optimized AMOLED dark mode battery usage', 'Fixed download resume bug'] },
      { version: '2.3.1', date: '2026-10-28', notes: ['Added Bengali language localization', 'Enhanced security sandbox'] }
    ],
    downloadUrl: '#',
    featured: true,
    popular: true,
    recentlyAdded: false
  },
  {
    id: 'neon-code-runner',
    name: 'Neon Code Runner',
    developer: 'CyberDev Labs',
    category: 'Developer Tools',
    icon: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80',
    rating: 4.8,
    downloads: '88K',
    size: '18.7 MB',
    version: '3.1.2',
    updatedDate: 'Nov 09, 2026',
    summary: 'Fast on-the-go offline code execution sandbox for JavaScript, Python, and Web stacks.',
    summaryBn: 'জাভাস্ক্রিপ্ট, পাইথন ও ওয়েব ফ্রন্টএন্ড কোড দ্রুত রান করার অফলাইন স্যান্ডবক্স।',
    description: 'An IDE designed specifically for tablets and smartphones. Includes full auto-completion, integrated node runtime, git sync, and markdown documentation viewer.',
    screenshots: [
      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80'
    ],
    features: [
      'Syntax highlighting for 40+ languages',
      'Offline HTML/CSS/JS instant preview',
      'Git repository clone and commit',
      'Multi-tab editor with split screen'
    ],
    changelog: [
      { version: '3.1.2', date: '2026-11-09', notes: ['Added TypeScript 5.4 support', 'Improved virtual keyboard shortcuts'] }
    ],
    downloadUrl: '#',
    featured: true,
    popular: true,
    recentlyAdded: false
  },
  {
    id: 'cyber-vault-guard',
    name: 'CyberVault 2FA & Password Guard',
    developer: 'Quantum Security',
    category: 'Security',
    icon: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=150&auto=format&fit=crop&q=80',
    rating: 4.9,
    downloads: '210K',
    size: '9.2 MB',
    version: '4.0.0',
    updatedDate: 'Nov 12, 2026',
    summary: 'Zero-knowledge end-to-end encrypted authenticator and password vault.',
    summaryBn: 'জিরো-নলেজ এনক্রিপ্টেড টু-ফ্যাক্টর অথেনটিকেটর এবং পাসওয়ার্ড ভল্ট।',
    description: 'Military-grade AES-256 GCM encrypted authenticator compatible with Google Authenticator, Authy and Steam. Store passkeys, secure notes, and scan QR codes safely.',
    screenshots: [
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=80'
    ],
    features: [
      'Time-based One Time Password (TOTP) support',
      'Encrypted backup to self-hosted cloud or file',
      'Biometric fingerprint / face unlock',
      'Breached credential alerts'
    ],
    changelog: [
      { version: '4.0.0', date: '2026-11-12', notes: ['Passkey support added', 'Material You UI rewrite'] }
    ],
    downloadUrl: '#',
    featured: false,
    popular: true,
    recentlyAdded: false
  },
  {
    id: 'prompt-master-ai',
    name: 'PromptMaster AI Studio',
    developer: 'Afjal AI Innovations',
    category: 'AI Tools',
    icon: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=150&auto=format&fit=crop&q=80',
    rating: 4.7,
    downloads: '42K',
    size: '14.1 MB',
    version: '1.5.0',
    updatedDate: 'Nov 16, 2026',
    summary: 'Curated library of 5,000+ battle-tested prompts for ChatGPT, Midjourney, Claude and Gemini.',
    summaryBn: 'চ্যাটজিপিটি, মিডজার্নি ও ক্লডের জন্য ৫০০০+ প্রস্তুত প্রম্পটের বিশাল লাইব্রেরি।',
    description: 'Supercharge your AI interactions with categorized prompt templates, variable injectors, prompt optimization engine, and direct API testing.',
    screenshots: [
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&auto=format&fit=crop&q=80'
    ],
    features: [
      'Interactive prompt variables builder',
      'One-click copy to clipboard',
      'Categories for Coding, Copywriting, Marketing, SEO, and Art',
      'Offline favorites vault'
    ],
    changelog: [
      { version: '1.5.0', date: '2026-11-16', notes: ['Added 800 new Gemini 1.5 Pro prompts', 'Dark cyberpunk theme refresh'] }
    ],
    downloadUrl: '#',
    featured: false,
    popular: false,
    recentlyAdded: true
  }
];
