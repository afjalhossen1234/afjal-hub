import React, { createContext, useContext, useEffect, useState } from 'react';

type Language = 'bn' | 'en';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.services': 'All Services',
    'nav.categories': 'Categories',
    'nav.devtools': 'Developer Tools',
    'nav.about': 'About Us',
    'nav.login': 'Login',
    'nav.signup': 'Sign Up',
    'nav.store': 'Store',
    'nav.dashboard': 'Dashboard',
    'hero.badge': 'Your Ultimate Online Hub',
    'hero.heading1': 'All Websites & Services',
    'hero.heading2': 'in One Place',
    'hero.subtitle': 'Discover, explore and access all your favorite websites, online tools and services — faster, easier and smarter! 🚀',
    'hero.searchPlaceholder': 'Search for websites, tools or services...',
    'hero.searchBtn': 'Search',
    'hero.popularSearches': 'Popular Searches:',
    'section.featured': 'Featured Websites',
    'section.popular': 'Popular Services',
    'section.recent': 'Recently Added',
    'section.categories': 'Website Categories',
    'section.devtoolsPreview': 'Developer Tools Suite',
    'section.store': 'Afjal Hub Store',
    'section.stats': 'Platform Statistics',
    'action.visit': 'Visit Website',
    'action.details': 'Details',
    'action.bookmark': 'Bookmark',
    'action.bookmarked': 'Bookmarked',
    'action.filter': 'Filter',
    'action.sort': 'Sort By',
    'footer.rights': 'All rights reserved.',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms & Conditions',
    'footer.contact': 'Contact Us',
    'footer.help': 'Help Center',
  },
  bn: {
    'nav.home': 'হোম',
    'nav.services': 'সকল সার্ভিস',
    'nav.categories': 'ক্যাটাগরি',
    'nav.devtools': 'ডেভেলপার টুলস',
    'nav.about': 'আমাদের সম্পর্কে',
    'nav.login': 'লগইন',
    'nav.signup': 'সাইন আপ',
    'nav.store': 'স্টোর',
    'nav.dashboard': 'ড্যাশবোর্ড',
    'hero.badge': 'আপনার নির্ভরযোগ্য অনলাইন হাব',
    'hero.heading1': 'সকল ওয়েবসাইট ও সেবা',
    'hero.heading2': 'একই প্ল্যাটফর্মে',
    'hero.subtitle': 'আপনার প্রয়োজনীয় সকল ওয়েবসাইট, অনলাইন টুলস ও এআই সেবা খুঁজুন ও সহজে ব্যবহার করুন — দ্রুত, সহজে ও স্মার্টভাবে! 🚀',
    'hero.searchPlaceholder': 'ওয়েবসাইট, টুলস বা সেবা খুঁজুন...',
    'hero.searchBtn': 'অনুসন্ধান',
    'hero.popularSearches': 'জনপ্রিয় অনুসন্ধান:',
    'section.featured': 'বাছাইকৃত ওয়েবসাইট',
    'section.popular': 'জনপ্রিয় সেবাসমূহ',
    'section.recent': 'সম্প্রতি যুক্ত হয়েছে',
    'section.categories': 'ক্যাটাগরি সমূহ',
    'section.devtoolsPreview': 'ডেভেলপার টুলস সুইট',
    'section.store': 'আফজাল হাব স্টোর',
    'section.stats': 'প্ল্যাটফর্ম পরিসংখ্যান',
    'action.visit': 'ওয়েবসাইটে যান',
    'action.details': 'বিস্তারিত',
    'action.bookmark': 'বুকমার্ক',
    'action.bookmarked': 'সংরক্ষিত',
    'action.filter': 'ফিল্টার',
    'action.sort': 'সাজান',
    'footer.rights': 'সর্বস্বত্ব সংরক্ষিত।',
    'footer.privacy': 'গোপনীয়তা নীতি',
    'footer.terms': 'শর্তাবলী',
    'footer.contact': 'যোগাযোগ',
    'footer.help': 'হেল্প সেন্টার',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('afjal_lang');
    return (saved === 'bn' || saved === 'en') ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('afjal_lang', language);
    if (language === 'bn') {
      document.body.classList.add('font-bangla');
    } else {
      document.body.classList.remove('font-bangla');
    }
  }, [language]);

  const toggleLanguage = () => {
    setLanguageState(prev => (prev === 'en' ? 'bn' : 'en'));
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
