import React from 'react';
import { X, ExternalLink, Bookmark, Star, ShieldCheck, Globe, Share2, Eye } from 'lucide-react';
import { WebsiteItem } from '../../types/website';
import { useBookmark } from '../../context/BookmarkContext';
import { useLanguage } from '../../context/LanguageContext';
import { WEBSITES_DATA } from '../../data/websitesData';
import { useAdmin } from '../../context/AdminContext';

interface WebsiteDetailModalProps {
  site: WebsiteItem | null;
  onClose: () => void;
  onSelectRelated: (site: WebsiteItem) => void;
  onOpenBrowser: (site: WebsiteItem) => void;
}

export const WebsiteDetailModal: React.FC<WebsiteDetailModalProps> = ({
  site,
  onClose,
  onSelectRelated,
  onOpenBrowser
}) => {
  const { isBookmarked, toggleBookmark, recordVisit } = useBookmark();
  const { language, t } = useLanguage();

  const { websites } = useAdmin();
  if (!site) return null;

  const bookmarked = isBookmarked(site.id);

  // Get related websites from same category using live database
  const activeList = websites && websites.length > 0 ? websites : WEBSITES_DATA;
  const relatedSites = activeList
    .filter(item => item.category === site.category && item.id !== site.id)
    .slice(0, 3);

  const handleLaunch = () => {
    recordVisit(site);
    if (site.allowsEmbed) {
      onOpenBrowser(site);
      onClose();
    } else {
      window.open(site.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(site.url);
    alert('Website URL copied to clipboard: ' + site.url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl bg-[#070D1E] border border-cyan-500/30 rounded-3xl shadow-2xl p-6 sm:p-8 z-10 max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Header */}
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 p-2.5 flex items-center justify-center flex-shrink-0 shadow-inner">
            <img 
              src={site.logo} 
              alt={site.name} 
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-black text-white">{site.name}</h2>
              {site.badge && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {site.badge}
                </span>
              )}
            </div>

            <p className="text-xs text-cyan-400 font-semibold mt-0.5">
              {language === 'bn' ? site.categoryLabelBn : site.categoryLabel}
            </p>

            {/* Metrics */}
            <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span className="font-bold text-white">{site.rating}</span>
                <span>/ 5.0</span>
              </div>
              <span>•</span>
              <div>
                <span className="font-semibold text-white">{site.visits}</span> monthly visits
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-6 space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">About This Platform</h4>
          <p className="text-sm text-slate-200 leading-relaxed">
            {language === 'bn' && site.descriptionBn ? site.descriptionBn : site.description}
          </p>
          {site.descriptionBn && language !== 'bn' && (
            <p className="text-xs text-slate-400 italic">
              Bengali Summary: {site.descriptionBn}
            </p>
          )}
        </div>

        {/* Security & Frame Policy Note */}
        <div className="mt-4 p-3.5 rounded-2xl bg-slate-900/60 border border-blue-500/20 flex items-start gap-3 text-xs">
          <ShieldCheck className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
          <div className="text-slate-300">
            <span className="font-semibold text-white">Browser Security & Embed Compliance: </span>
            {site.allowsEmbed ? (
              <span>This website permits safe sandboxed in-app preview rendering.</span>
            ) : (
              <span>Due to CSP & X-Frame-Options security policies, this platform opens securely via a dedicated external browser session.</span>
            )}
          </div>
        </div>

        {/* Tags */}
        <div className="mt-5">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category Tags</h4>
          <div className="flex flex-wrap gap-2">
            {site.tags.map(tag => (
              <span key={tag} className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 text-cyan-300 border border-slate-700/80">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            onClick={handleLaunch}
            className="flex-1 btn-neon-primary py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
          >
            <Globe className="w-4 h-4" />
            <span>Open {site.name}</span>
            <ExternalLink className="w-4 h-4" />
          </button>

          <button
            onClick={() => toggleBookmark(site.id)}
            className={`px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2 border transition-all ${
              bookmarked 
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-glow-cyan' 
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
            <span>{bookmarked ? 'Saved' : 'Save'}</span>
          </button>

          <button
            onClick={handleCopy}
            className="p-3 rounded-2xl bg-slate-900 text-slate-300 border border-slate-700 hover:border-slate-500 flex items-center justify-center"
            title="Copy URL"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Related Platforms */}
        {relatedSites.length > 0 && (
          <div className="mt-8 pt-6 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Related Websites in this Category</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {relatedSites.map(rel => (
                <div
                  key={rel.id}
                  onClick={() => onSelectRelated(rel)}
                  className="p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 cursor-pointer flex items-center gap-2.5 transition-all"
                >
                  <img src={rel.logo} alt={rel.name} className="w-6 h-6 object-contain" />
                  <div className="truncate">
                    <p className="text-xs font-bold text-white truncate">{rel.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{rel.categoryLabel}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
