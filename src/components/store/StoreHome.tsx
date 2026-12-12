import React, { useState, useMemo } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Download, 
  Star, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { STORE_APPS_DATA } from '../../data/storeAppsData';
import { StoreApp } from '../../types/store';
import { AppDetailModal } from './AppDetailModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAdmin } from '../../context/AdminContext';

export const StoreHome: React.FC = () => {
  const { language } = useLanguage();
  const { storeApps } = useAdmin();
  const [filter, setFilter] = useState<'all' | 'featured' | 'popular' | 'recent'>('all');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState<StoreApp | null>(null);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  const activeAppsList = storeApps && storeApps.length > 0 ? storeApps : STORE_APPS_DATA;

  const filteredApps = useMemo(() => {
    let result = [...activeAppsList];
    if (filter === 'featured') result = result.filter(a => a.featured);
    if (filter === 'popular') result = result.filter(a => a.popular);
    if (filter === 'recent') result = result.filter(a => a.recentlyAdded);

    const q = search.toLowerCase().trim();
    if (q) {
      result = result.filter(a => 
        a.name.toLowerCase().includes(q) || 
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [activeAppsList, filter, search]);

  const handleDownload = (app: StoreApp) => {
    // Generate dummy APK file download
    const blob = new Blob([`Afjal Hub App Store - ${app.name} APK\nVersion: ${app.version}`], { type: 'application/vnd.android.package-archive' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${app.name.toLowerCase().replace(/\s+/g, '_')}-v${app.version}.apk`;
    a.click();
    URL.revokeObjectURL(url);

    setDownloadToast(`Downloading ${app.name} (${app.size})...`);
    setTimeout(() => setDownloadToast(null), 3000);
  };

  return (
    <div className="w-full py-6 space-y-6">
      
      {/* Store Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-cyan-500/30 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30 text-xs font-bold uppercase tracking-wider mb-3">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Afjal Hub App Store</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Curated Web & Mobile Applications
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
            Discover verified utilities, offline dev engines, security passkey vaults, and AI prompt studios designed for the Afjal Hub ecosystem.
          </p>
        </div>

        {/* Search */}
        <div className="w-full md:w-72 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Store apps..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950/80 rounded-xl text-xs text-white placeholder-slate-400 border border-slate-700 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filter === 'all'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          All Applications ({activeAppsList.length})
        </button>
        <button
          onClick={() => setFilter('featured')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filter === 'featured'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Featured Apps
        </button>
        <button
          onClick={() => setFilter('popular')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filter === 'popular'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Most Popular
        </button>
        <button
          onClick={() => setFilter('recent')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filter === 'recent'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Recently Added
        </button>
      </div>

      {downloadToast && (
        <div className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4" />
          <span>{downloadToast}</span>
        </div>
      )}

      {/* Apps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredApps.map(app => (
          <div
            key={app.id}
            onClick={() => setSelectedApp(app)}
            className="glass-card rounded-2xl p-5 cursor-pointer flex flex-col justify-between group hover:border-cyan-400/50 hover:shadow-glow-cyan transition-all"
          >
            <div>
              <div className="flex items-start gap-4">
                <img
                  src={app.icon}
                  alt={app.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-700 group-hover:border-cyan-400/50 transition-colors shadow-inner flex-shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {app.name}
                    </h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-mono">
                      v{app.version}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{app.developer} • {app.category}</p>

                  <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                    <div className="flex items-center gap-1 text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span className="font-bold text-white">{app.rating}</span>
                    </div>
                    <span>•</span>
                    <span>{app.downloads} installs</span>
                    <span>•</span>
                    <span>{app.size}</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 mt-3 line-clamp-2 leading-relaxed">
                {language === 'bn' && app.summaryBn ? app.summaryBn : app.summary}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-cyan-400 font-semibold group-hover:underline">
                View Details & Screenshots
              </span>

              <button
                onClick={(e) => { e.stopPropagation(); handleDownload(app); }}
                className="btn-neon-secondary px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3 h-3 text-cyan-400" />
                <span>Install APK</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      <AppDetailModal
        app={selectedApp}
        onClose={() => setSelectedApp(null)}
        onDownload={handleDownload}
      />

    </div>
  );
};
