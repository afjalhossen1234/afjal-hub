import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, Globe, Wrench, Cpu, ShieldCheck, Code, ExternalLink, ArrowRight, CornerDownLeft } from 'lucide-react';
import { WEBSITES_DATA, POPULAR_SEARCHES } from '../../data/websitesData';
import { DEV_TOOLS_LIST } from '../../data/devtoolsData';
import { STORE_APPS_DATA } from '../../data/storeAppsData';
import { WebsiteItem } from '../../types/website';
import { useAdmin } from '../../context/AdminContext';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectWebsite: (site: WebsiteItem) => void;
  onSelectDevTool: (toolId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectWebsite,
  onSelectDevTool
}) => {
  const { websites, devTools, storeApps } = useAdmin();
  const [query, setQuery] = useState('');

  const activeWebsites = websites && websites.length > 0 ? websites : WEBSITES_DATA;
  const activeDevTools = devTools && devTools.length > 0 ? devTools : DEV_TOOLS_LIST;
  const activeApps = storeApps && storeApps.length > 0 ? storeApps : STORE_APPS_DATA;

  // Handle Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // toggle
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const searchResults = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return { websites: [], devtools: [], apps: [] };

    const matchingWebsites = activeWebsites.filter(site => 
      site.name.toLowerCase().includes(q) ||
      site.description.toLowerCase().includes(q) ||
      site.tags.some(tag => tag.toLowerCase().includes(q)) ||
      site.categoryLabel.toLowerCase().includes(q)
    ).slice(0, 5);

    const matchingDevTools = activeDevTools.filter(tool =>
      tool.name.toLowerCase().includes(q) ||
      tool.tagline.toLowerCase().includes(q) ||
      tool.features.some(f => f.toLowerCase().includes(q))
    ).slice(0, 3);

    const matchingApps = activeApps.filter(app =>
      app.name.toLowerCase().includes(q) ||
      app.summary.toLowerCase().includes(q) ||
      app.category.toLowerCase().includes(q)
    ).slice(0, 3);

    return { websites: matchingWebsites, devtools: matchingDevTools, apps: matchingApps };
  }, [query, activeWebsites, activeDevTools, activeApps]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl bg-[#070e22] border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 bg-[#09122c]/60">
          <Search className="w-5 h-5 text-cyan-400 mr-3 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for websites, tools, services, apps..."
            className="w-full bg-transparent text-white placeholder-slate-400 text-base focus:outline-none"
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-white mr-2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono bg-slate-800 text-slate-400 rounded border border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Popular Tags when query is empty */}
        {!query && (
          <div className="p-5">
            <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1.5">
              <span>🔥</span> Popular Searches
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map(item => (
                <button
                  key={item}
                  onClick={() => setQuery(item)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-800/80 hover:bg-cyan-500/20 text-slate-200 hover:text-cyan-300 border border-slate-700/60 hover:border-cyan-500/40 transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-800/80">
              <p className="text-xs font-semibold text-slate-400 mb-3">Quick Navigation</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { onSelectDevTool('github-to-apk'); onClose(); }}
                  className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-cyan-500/10 border border-slate-800 hover:border-cyan-500/30 text-left flex items-center gap-2.5 transition-colors"
                >
                  <Code className="w-4 h-4 text-cyan-400" />
                  <div>
                    <p className="text-xs font-bold text-white">GitHub Store</p>
                    <p className="text-[10px] text-slate-400">Direct Android APKs</p>
                  </div>
                </button>
                <button
                  onClick={() => { onSelectDevTool('code-editor'); onClose(); }}
                  className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-purple-500/10 border border-slate-800 hover:border-purple-500/30 text-left flex items-center gap-2.5 transition-colors"
                >
                  <Cpu className="w-4 h-4 text-purple-400" />
                  <div>
                    <p className="text-xs font-bold text-white">Live Code Sandbox</p>
                    <p className="text-[10px] text-slate-400">Run HTML/JS directly</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Results List */}
        {query && (
          <div className="p-4 overflow-y-auto space-y-4">
            {/* Websites Results */}
            {searchResults.websites.length > 0 && (
              <div>
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Websites & Platforms</p>
                <div className="space-y-1.5">
                  {searchResults.websites.map(site => (
                    <div
                      key={site.id}
                      onClick={() => { onSelectWebsite(site); onClose(); }}
                      className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 hover:border-cyan-500/40 flex items-center justify-between cursor-pointer group transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <img 
                          src={site.logo} 
                          alt={site.name} 
                          className="w-8 h-8 rounded-lg object-contain bg-slate-950 p-1 border border-slate-800"
                          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                        />
                        <div>
                          <p className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                            {site.name}
                          </p>
                          <p className="text-xs text-slate-400 line-clamp-1">{site.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                          {site.categoryLabel}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dev Tools Results */}
            {searchResults.devtools.length > 0 && (
              <div>
                <p className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">Developer Tools</p>
                <div className="space-y-1.5">
                  {searchResults.devtools.map(tool => (
                    <div
                      key={tool.id}
                      onClick={() => { onSelectDevTool(tool.id); onClose(); }}
                      className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 hover:border-purple-500/40 flex items-center justify-between cursor-pointer group transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                          <Code className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white group-hover:text-purple-300">
                            {tool.name}
                          </p>
                          <p className="text-xs text-slate-400 line-clamp-1">{tool.tagline}</p>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                        {tool.badge}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {searchResults.websites.length === 0 && searchResults.devtools.length === 0 && searchResults.apps.length === 0 && (
              <div className="text-center py-10">
                <p className="text-sm text-slate-400">No results found for "<span className="text-cyan-300">{query}</span>"</p>
                <p className="text-xs text-slate-500 mt-1">Try searching for Google, YouTube, APK, or Code.</p>
              </div>
            )}
          </div>
        )}

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-[#050B18] border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Navigate with mouse or tap</span>
          <div className="flex items-center gap-1 text-cyan-400 font-mono">
            <CornerDownLeft className="w-3 h-3" />
            <span>Afjal Hub Global Search</span>
          </div>
        </div>
      </div>
    </div>
  );
};
