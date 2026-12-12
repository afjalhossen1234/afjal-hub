import React from 'react';
import { Bookmark, ExternalLink, Star, Eye, Sparkles } from 'lucide-react';
import { WebsiteItem } from '../../types/website';
import { useBookmark } from '../../context/BookmarkContext';
import { useLanguage } from '../../context/LanguageContext';

interface WebsiteCardProps {
  site: WebsiteItem;
  onOpenDetails: (site: WebsiteItem) => void;
  onOpenBrowser: (site: WebsiteItem) => void;
}

export const WebsiteCard: React.FC<WebsiteCardProps> = ({
  site,
  onOpenDetails,
  onOpenBrowser
}) => {
  const { isBookmarked, toggleBookmark, recordVisit } = useBookmark();
  const { language, t } = useLanguage();
  const bookmarked = isBookmarked(site.id);

  const handleVisit = (e: React.MouseEvent) => {
    e.stopPropagation();
    recordVisit(site);
    if (site.allowsEmbed) {
      onOpenBrowser(site);
    } else {
      window.open(site.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleBookmark(site.id);
  };

  return (
    <div 
      onClick={() => onOpenDetails(site)}
      className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between group cursor-pointer relative overflow-hidden transition-all duration-300 hover:border-cyan-400/50 hover:shadow-glow-cyan"
    >
      {/* Top Card Bar: Logo, Name, Badge, Bookmark */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="w-12 h-12 rounded-xl bg-slate-900/90 border border-slate-700/80 p-2 flex items-center justify-center group-hover:border-cyan-400/60 transition-colors shadow-inner flex-shrink-0">
              <img 
                src={site.logo} 
                alt={site.name} 
                className="w-full h-full object-contain"
                onError={(e) => {
                  // Fallback to first letter
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>

            {/* Name & Category */}
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {site.name}
                </h3>
                {site.badge && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    site.badge === 'Popular' 
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : site.badge === 'AI Powered'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  }`}>
                    {site.badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 font-medium">
                {language === 'bn' ? (site.categoryLabelBn || site.categoryLabel) : site.categoryLabel}
              </p>
            </div>
          </div>

          {/* Bookmark Button */}
          <button
            onClick={handleBookmark}
            aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              bookmarked
                ? 'bg-cyan-500 text-slate-950 shadow-glow-cyan'
                : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700'
            }`}
            title={bookmarked ? 'Remove Bookmark' : 'Add to Bookmarks'}
          >
            <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 mb-3">
          {language === 'bn' && site.descriptionBn ? site.descriptionBn : site.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {site.tags.slice(0, 3).map((tag) => (
            <span 
              key={tag}
              className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/50"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
        {/* Rating & Traffic stats */}
        <div className="flex items-center gap-3 text-slate-400 text-[11px]">
          <div className="flex items-center gap-1 text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span className="font-bold">{site.rating}</span>
          </div>
          <span>•</span>
          <span className="text-slate-400">{site.visits} visits</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleVisit}
            className="px-3 py-1.5 rounded-xl btn-neon-secondary text-xs font-semibold flex items-center gap-1.5"
          >
            <span>{t('action.visit')}</span>
            <ExternalLink className="w-3 h-3 text-cyan-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
