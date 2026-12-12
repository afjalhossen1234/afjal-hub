import { CategoryId } from '../types/website';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  nameBn: string;
  iconName: string;
  count: number;
  gradient: string;
  description: string;
  descriptionBn: string;
}

export const CATEGORIES_DATA: CategoryMeta[] = [
  {
    id: 'all',
    name: 'All Services',
    nameBn: 'সকল সার্ভিস',
    iconName: 'LayoutGrid',
    count: 42,
    gradient: 'from-cyan-500 to-blue-600',
    description: 'Explore all online tools, platforms and services curated for you.',
    descriptionBn: 'আপনার জন্য বাছাই করা সমস্ত অনলাইন টুলস, প্ল্যাটফর্ম ও সেবা।'
  },
  {
    id: 'websites',
    name: 'Websites',
    nameBn: 'ওয়েবসাইট',
    iconName: 'Globe',
    count: 14,
    gradient: 'from-blue-500 to-cyan-400',
    description: 'Top global websites, knowledge portals, and search engines.',
    descriptionBn: 'শীর্ষ বৈশ্বিক ওয়েবসাইট, তথ্য ভাণ্ডার এবং সার্চ ইঞ্জিন।'
  },
  {
    id: 'tools',
    name: 'Tools',
    nameBn: 'টুলস',
    iconName: 'Wrench',
    count: 10,
    gradient: 'from-cyan-400 to-teal-500',
    description: 'Online utilities, converters, graphic design and PDF tools.',
    descriptionBn: 'অনলাইন ইউটিলিটি, ফাইল কনভার্টার, গ্রাফিক ডিজাইন ও পিডিএফ টুলস।'
  },
  {
    id: 'ai-tools',
    name: 'AI Tools',
    nameBn: 'এআই টুলস',
    iconName: 'Cpu',
    count: 8,
    gradient: 'from-purple-500 to-pink-500',
    description: 'Generative AI, LLMs, image generation and AI assistants.',
    descriptionBn: 'কৃত্রিম বুদ্ধিমত্তা, জেনারেটিভ এআই, ইমেজ জেনারেশন ও স্মার্ট অ্যাসিস্ট্যান্ট।'
  },
  {
    id: 'security',
    name: 'Security',
    nameBn: 'সিকিউরিটি',
    iconName: 'ShieldCheck',
    count: 6,
    gradient: 'from-emerald-500 to-cyan-500',
    description: 'Cybersecurity, password managers, malware scanning and VPNs.',
    descriptionBn: 'সাইবার নিরাপত্তা, পাসওয়ার্ড ম্যানেজার, স্ক্যানার ও গোপনীয়তা।'
  },
  {
    id: 'education',
    name: 'Education',
    nameBn: 'শিক্ষা',
    iconName: 'GraduationCap',
    count: 7,
    gradient: 'from-amber-400 to-orange-500',
    description: 'Interactive courses, tutorials, programming camps and academies.',
    descriptionBn: 'ইন্টারেক্টিভ কোর্স, টিউটোরিয়াল, প্রোগ্রামিং ক্যাম্প ও একাডেমি।'
  },
  {
    id: 'games',
    name: 'Games',
    nameBn: 'গেমস',
    iconName: 'Gamepad2',
    count: 5,
    gradient: 'from-violet-500 to-fuchsia-500',
    description: 'Online gaming portals, indie games, and cloud gaming platforms.',
    descriptionBn: 'অনলাইন গেমিং পোর্টাল, ইন্ডি গেমস ও ক্লাউড গেমিং প্ল্যাটফর্ম।'
  },
  {
    id: 'developer',
    name: 'Developer',
    nameBn: 'ডেভেলপার',
    iconName: 'Code',
    count: 9,
    gradient: 'from-blue-600 to-indigo-600',
    description: 'Code repositories, APIs, cloud consoles and developer ecosystems.',
    descriptionBn: 'কোড রিপোজিটরি, এপিআই, ক্লাউড কনসোল ও ডেভেলপার ইকোসিস্টেম।'
  }
];
