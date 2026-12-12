import React from 'react';
import { 
  Sparkles, 
  Flame, 
  Clock, 
  Layers, 
  Code2, 
  ArrowRight, 
  Cpu, 
  ShieldCheck, 
  Users, 
  Download, 
  TrendingUp
} from 'lucide-react';
import { WebsiteGrid } from '../directory/WebsiteGrid';
import { CATEGORIES_DATA } from '../../data/categoriesData';
import { DEV_TOOLS_LIST } from '../../data/devtoolsData';
import { CategoryId, WebsiteItem } from '../../types/website';
import { useLanguage } from '../../context/LanguageContext';
import { useAdmin } from '../../context/AdminContext';

interface HomeContentProps {
  onSelectCategory: (cat: CategoryId) => void;
  onNavigateTab: (tab: string) => void;
  onOpenWebsiteDetails: (site: WebsiteItem) => void;
}

export const HomeContent: React.FC<HomeContentProps> = ({
  onSelectCategory,
  onNavigateTab,
  onOpenWebsiteDetails
}) => {
  const { language, t } = useLanguage();
  const { categories, devTools, websites } = useAdmin();

  const activeCategories = categories && categories.length > 0 ? categories : CATEGORIES_DATA;
  const activeDevTools = devTools && devTools.length > 0 ? devTools : DEV_TOOLS_LIST;
  const activeWebsites = websites && websites.length > 0 ? websites : [];

  return (
    <div className="space-y-16">
      
      {/* 1. Featured Websites Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">{t('section.featured')}</h2>
              <p className="text-xs text-slate-400">Hand-picked top tier platforms and essential utilities</p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('directory')}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 group"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <WebsiteGrid limit={6} hideFilters={true} />
      </section>

      {/* 2. Website Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
            Explore Ecosystem
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white mt-2">
            {t('section.categories')}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse specialized collections categorized for maximum productivity.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {activeCategories.filter(c => c.id !== 'all').map(cat => {
            const count = activeWebsites.length > 0 
              ? activeWebsites.filter(s => s.category === cat.id).length 
              : cat.count;

            return (
              <div
                key={cat.id}
                onClick={() => { onSelectCategory(cat.id as CategoryId); onNavigateTab('directory'); }}
                className="glass-card rounded-2xl p-5 cursor-pointer group hover:border-cyan-400/50 hover:shadow-glow-cyan transition-all flex flex-col justify-between"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${cat.gradient} p-2.5 text-white shadow-lg mb-3 group-hover:scale-110 transition-transform`}>
                    <Layers className="w-full h-full" />
                  </div>
                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {language === 'bn' ? cat.nameBn : cat.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {language === 'bn' ? cat.descriptionBn : cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono text-cyan-300">{count} Platforms</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Developer Tools Preview Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl glass-panel border border-cyan-500/30 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                <Code2 className="w-3.5 h-3.5" />
                <span>Next-Gen Dev Studios</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {t('section.devtoolsPreview')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                One-click cloud pipelines to turn web repositories into signed APK packages and PWAs.
              </p>
            </div>

            <button
              onClick={() => onNavigateTab('devtools')}
              className="btn-neon-primary px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-glow-cyan"
            >
              <span>Explore All Developer Tools</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeDevTools.slice(0, 3).map(tool => (
              <div
                key={tool.id}
                onClick={() => onNavigateTab(`dev-${tool.id}`)}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-400/50 hover:bg-slate-900/90 cursor-pointer group transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-cyan-500/20 text-cyan-300">
                      {tool.badge}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">{tool.category}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tool.tagline}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-cyan-400 font-semibold">
                  <span>Open Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Statistics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-blue-500/20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
            <div className="p-2">
              <span className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                10,000+
              </span>
              <p className="text-xs font-semibold text-slate-300 mt-1">Active Daily Explorers</p>
            </div>
            <div className="p-2">
              <span className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                40+
              </span>
              <p className="text-xs font-semibold text-slate-300 mt-1">Curated Services & Tools</p>
            </div>
            <div className="p-2">
              <span className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                150K+
              </span>
              <p className="text-xs font-semibold text-slate-300 mt-1">APKs & Packages Built</p>
            </div>
            <div className="p-2">
              <span className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
                99.9%
              </span>
              <p className="text-xs font-semibold text-slate-300 mt-1">Platform Reliability</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
