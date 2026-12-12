import React, { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown, Sparkles, Layers, SlidersHorizontal } from 'lucide-react';
import { WebsiteItem, CategoryId } from '../../types/website';
import { WEBSITES_DATA } from '../../data/websitesData';
import { CATEGORIES_DATA } from '../../data/categoriesData';
import { WebsiteCard } from './WebsiteCard';
import { WebsiteDetailModal } from './WebsiteDetailModal';
import { InAppBrowserModal } from './InAppBrowserModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAdmin } from '../../context/AdminContext';

interface WebsiteGridProps {
  initialCategory?: CategoryId;
  searchFilter?: string;
  title?: string;
  subtitle?: string;
  limit?: number;
  hideFilters?: boolean;
}

export const WebsiteGrid: React.FC<WebsiteGridProps> = ({
  initialCategory = 'all',
  searchFilter = '',
  title,
  subtitle,
  limit,
  hideFilters = false
}) => {
  const { language, t } = useLanguage();
  const { websites, categories } = useAdmin();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>(initialCategory);
  const [localSearch, setLocalSearch] = useState(searchFilter);
  const [sortBy, setSortBy] = useState<'featured' | 'popular' | 'rating' | 'recent' | 'name'>('featured');
  
  // Modals state
  const [activeDetailSite, setActiveDetailSite] = useState<WebsiteItem | null>(null);
  const [activeBrowserSite, setActiveBrowserSite] = useState<WebsiteItem | null>(null);

  // Live data sources with static fallbacks
  const sourceWebsites = useMemo(() => {
    return websites && websites.length > 0 ? websites : WEBSITES_DATA;
  }, [websites]);

  const sourceCategories = useMemo(() => {
    return categories && categories.length > 0 ? categories : CATEGORIES_DATA;
  }, [categories]);

  // Filter & Sort
  const filteredWebsites = useMemo(() => {
    let result = [...sourceWebsites];

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(site => site.category === selectedCategory);
    }

    // Search query
    const q = (localSearch || searchFilter).toLowerCase().trim();
    if (q) {
      result = result.filter(site =>
        site.name.toLowerCase().includes(q) ||
        site.description.toLowerCase().includes(q) ||
        site.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }

    // Sort
    if (sortBy === 'featured') {
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    } else if (sortBy === 'popular') {
      result.sort((a, b) => parseFloat(b.visits) - parseFloat(a.visits));
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'recent') {
      result.sort((a, b) => (b.recentlyAdded ? 1 : 0) - (a.recentlyAdded ? 1 : 0));
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (limit) {
      return result.slice(0, limit);
    }

    return result;
  }, [sourceWebsites, selectedCategory, localSearch, searchFilter, sortBy, limit]);

  return (
    <section className="w-full py-8">
      {/* Optional Title Bar */}
      {title && (
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-glow-cyan"></span>
              <h2 className="text-xl sm:text-2xl font-black text-white">{title}</h2>
            </div>
            {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
          </div>

          <span className="text-xs text-slate-400 font-mono">
            Showing <strong className="text-cyan-300">{filteredWebsites.length}</strong> items
          </span>
        </div>
      )}

      {/* Filter and Controls Toolbar (if not hidden) */}
      {!hideFilters && (
        <div className="mb-8 space-y-4">
          
          {/* Category Pill Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {sourceCategories.map(cat => {
              const active = selectedCategory === cat.id;
              const catCount = cat.id === 'all' 
                ? sourceWebsites.length 
                : sourceWebsites.filter(s => s.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id as CategoryId)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan border border-cyan-400/50'
                      : 'bg-slate-900/60 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <span>{language === 'bn' ? cat.nameBn : cat.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${active ? 'bg-black/30 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    {catCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search bar inside directory + Sort By Dropdown */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/40 p-3 rounded-2xl border border-slate-800 backdrop-blur-md">
            
            {/* Input Search */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter current results..."
                className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
              {localSearch && (
                <button 
                  onClick={() => setLocalSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  ×
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sort by:</span>
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort websites by"
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
              >
                <option value="featured">Featured First</option>
                <option value="popular">Most Visited</option>
                <option value="rating">Highest Rated</option>
                <option value="recent">Recently Added</option>
                <option value="name">Alphabetical (A-Z)</option>
              </select>
            </div>

          </div>
        </div>
      )}

      {/* Website Card Grid */}
      {filteredWebsites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredWebsites.map((site) => (
            <WebsiteCard
              key={site.id}
              site={site}
              onOpenDetails={(s) => setActiveDetailSite(s)}
              onOpenBrowser={(s) => setActiveBrowserSite(s)}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center bg-slate-900/30 rounded-3xl border border-dashed border-slate-800 p-8">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">No Websites Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            We couldn't find any websites matching "{localSearch || searchFilter}". Try different keywords or reset category filters.
          </p>
          <button
            onClick={() => { setSelectedCategory('all'); setLocalSearch(''); }}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/30 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Modals triggered from within the Grid */}
      <WebsiteDetailModal
        site={activeDetailSite}
        onClose={() => setActiveDetailSite(null)}
        onSelectRelated={(s) => setActiveDetailSite(s)}
        onOpenBrowser={(s) => {
          setActiveDetailSite(null);
          setActiveBrowserSite(s);
        }}
      />

      <InAppBrowserModal
        site={activeBrowserSite}
        onClose={() => setActiveBrowserSite(null)}
      />

    </section>
  );
};
