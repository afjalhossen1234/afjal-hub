import React, { useState } from 'react';
import { Search, ArrowRight, Zap, Flame, Sparkles } from 'lucide-react';
import { InteractiveLaptop } from './InteractiveLaptop';
import { CategoryDock } from './CategoryDock';
import { CategoryId } from '../../types/website';
import { useLanguage } from '../../context/LanguageContext';
import { POPULAR_SEARCHES } from '../../data/websitesData';

interface HeroSectionProps {
  onSearchSubmit: (query: string) => void;
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearchSubmit,
  selectedCategory,
  onSelectCategory
}) => {
  const { language, t } = useLanguage();
  const [searchInput, setSearchInput] = useState('');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearchSubmit(searchInput.trim());
    }
  };

  const handleTagClick = (tag: string) => {
    setSearchInput(tag);
    onSearchSubmit(tag);
  };

  return (
    <section className="relative w-full pt-6 pb-12 sm:pt-10 sm:pb-16 overflow-hidden">
      
      {/* Background Ambient Cosmic Mesh & Stars */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[450px] bg-gradient-to-tr from-cyan-600/15 via-blue-600/20 to-purple-600/15 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* World Map Outline SVG Watermark (Reference Image backdrop detail) */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 w-full max-w-6xl h-80 opacity-10 pointer-events-none -z-10 overflow-hidden">
        <svg viewBox="0 0 1000 400" className="w-full h-full text-cyan-400 fill-current">
          <circle cx="200" cy="150" r="2" />
          <circle cx="240" cy="180" r="1.5" />
          <circle cx="480" cy="120" r="2" />
          <circle cx="510" cy="160" r="1.5" />
          <circle cx="750" cy="190" r="2" />
          <circle cx="820" cy="140" r="1.8" />
          <circle cx="350" cy="220" r="1.5" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top 2-Column Grid: Left Text/Search, Right 3D Laptop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
          
          {/* Left Column: Heading, Subtitle, Search, Tags */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            
            {/* Pill Badge matching reference: "⚡ Your Ultimate Online Hub" */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-900/60 to-cyan-900/40 border border-cyan-400/40 text-cyan-300 text-xs sm:text-sm font-bold shadow-glow-cyan mb-5 animate-pulse-glow">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>{t('hero.badge')}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.15]">
              {t('hero.heading1')}{' '}
              <br className="hidden sm:inline" />
              <span className="text-gradient-cyan-purple font-black">
                {t('hero.heading2')}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl font-normal leading-relaxed">
              {t('hero.subtitle')}
            </p>

            {/* Interactive Search Bar (Matching Reference Image) */}
            <form 
              onSubmit={handleFormSubmit}
              className="mt-7 w-full max-w-xl"
            >
              <div className="relative flex items-center p-1.5 rounded-full bg-[#070e24]/90 border border-cyan-500/40 shadow-glow-cyan backdrop-blur-xl group hover:border-cyan-400 transition-all duration-300">
                <Search className="w-5 h-5 text-cyan-400 ml-3.5 mr-2 flex-shrink-0" />
                
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t('hero.searchPlaceholder')}
                  className="w-full bg-transparent text-white placeholder-slate-400 text-sm sm:text-base focus:outline-none pr-3"
                />

                <button
                  type="submit"
                  className="btn-neon-primary px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold flex items-center gap-1.5 flex-shrink-0 shadow-lg"
                >
                  <span>{t('hero.searchBtn')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Popular Searches Pills matching reference */}
            <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs">
              <div className="flex items-center gap-1 text-amber-400 font-bold mr-1">
                <Flame className="w-4 h-4 fill-amber-400" />
                <span className="text-slate-300 font-medium">{t('hero.popularSearches')}</span>
              </div>
              {POPULAR_SEARCHES.slice(0, 5).map(tag => (
                <button
                  key={tag}
                  onClick={() => handleTagClick(tag)}
                  className="px-3 py-1 rounded-full bg-slate-900/80 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/40 transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>

          </div>

          {/* Right Column: 3D Laptop with Orbital Rings & Brand Logos */}
          <div className="lg:col-span-5 flex justify-center items-center">
            <InteractiveLaptop />
          </div>

        </div>

        {/* Bottom Category Quick Dock */}
        <CategoryDock 
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
        />

      </div>
    </section>
  );
};
