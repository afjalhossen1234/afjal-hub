import React, { createContext, useContext, useEffect, useState } from 'react';
import { WebsiteItem } from '../types/website';
import { WEBSITES_DATA } from '../data/websitesData';
import { useAdmin } from './AdminContext';

interface VisitedItem {
  id: string;
  name: string;
  url: string;
  logo: string;
  visitedAt: string;
  category: string;
}

interface BookmarkContextType {
  bookmarks: string[];
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  bookmarkedWebsites: WebsiteItem[];
  recentVisits: VisitedItem[];
  recordVisit: (site: WebsiteItem) => void;
  clearHistory: () => void;
}

const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined);

export const BookmarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { websites } = useAdmin();

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_bookmarks');
      return saved ? JSON.parse(saved) : ['chatgpt', 'github', 'youtube'];
    } catch {
      return ['chatgpt', 'github', 'youtube'];
    }
  });

  const [recentVisits, setRecentVisits] = useState<VisitedItem[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_recent_visits');
      return saved ? JSON.parse(saved) : [
        { id: 'google', name: 'Google', url: 'https://www.google.com', logo: 'https://www.google.com/favicon.ico', visitedAt: 'Just now', category: 'Websites' },
        { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com', logo: 'https://chatgpt.com/favicon.ico', visitedAt: '15m ago', category: 'AI Tools' },
        { id: 'github', name: 'GitHub', url: 'https://github.com', logo: 'https://github.githubassets.com/favicons/favicon.svg', visitedAt: '1h ago', category: 'Developer' }
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('afjal_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('afjal_recent_visits', JSON.stringify(recentVisits));
  }, [recentVisits]);

  const toggleBookmark = (id: string) => {
    setBookmarks(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const isBookmarked = (id: string) => bookmarks.includes(id);

  const activeWebsitesList = websites && websites.length > 0 ? websites : WEBSITES_DATA;
  const bookmarkedWebsites = activeWebsitesList.filter(site => bookmarks.includes(site.id));

  const recordVisit = (site: WebsiteItem) => {
    const newItem: VisitedItem = {
      id: site.id,
      name: site.name,
      url: site.url,
      logo: site.logo,
      visitedAt: 'Just now',
      category: site.categoryLabel
    };

    setRecentVisits(prev => {
      const filtered = prev.filter(item => item.id !== site.id);
      return [newItem, ...filtered].slice(0, 15);
    });
  };

  const clearHistory = () => {
    setRecentVisits([]);
  };

  return (
    <BookmarkContext.Provider value={{
      bookmarks,
      toggleBookmark,
      isBookmarked,
      bookmarkedWebsites,
      recentVisits,
      recordVisit,
      clearHistory
    }}>
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmark = () => {
  const context = useContext(BookmarkContext);
  if (!context) {
    throw new Error('useBookmark must be used within a BookmarkProvider');
  }
  return context;
};
