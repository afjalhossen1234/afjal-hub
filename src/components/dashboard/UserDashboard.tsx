import React, { useState } from 'react';
import { 
  User, 
  Bookmark, 
  History, 
  Settings, 
  ShieldCheck, 
  Globe, 
  Moon, 
  Sun, 
  LogOut, 
  ExternalLink, 
  Trash2, 
  Sparkles,
  Edit3,
  CheckCircle2,
  Lock,
  Layers,
  Cpu
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBookmark } from '../../context/BookmarkContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserProfileModal } from './UserProfile';
import { WebsiteItem } from '../../types/website';

interface UserDashboardProps {
  onSelectWebsite: (site: WebsiteItem) => void;
  onNavigateTab: (tab: string) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  onSelectWebsite,
  onNavigateTab
}) => {
  const { user, logout, openLogin } = useAuth();
  const { bookmarkedWebsites, recentVisits, clearHistory, toggleBookmark } = useBookmark();
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, setLanguage, t } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'favorites' | 'history' | 'settings'>('overview');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  if (!user) {
    return (
      <div className="py-16 text-center max-w-md mx-auto glass-panel p-8 rounded-3xl border border-cyan-500/30">
        <User className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
        <h2 className="text-xl font-black text-white">Guest User Access</h2>
        <p className="text-xs text-slate-400 mt-2 mb-6">Log in or create a free Afjal Hub account to unlock your personal workspace, sync bookmarks and manage custom APK builds.</p>
        <button onClick={openLogin} className="w-full btn-neon-primary py-2.5 rounded-xl text-xs font-bold shadow-glow-cyan">
          Sign In Now
        </button>
      </div>
    );
  }

  return (
    <div className="w-full py-6 space-y-6">
      
      {/* Welcome & Profile Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-cyan-500/30 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-cyan-400 shadow-glow-cyan"
            />
            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#030712] flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-black stroke-[3]" />
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-black text-white">Welcome back, {user.fullName}!</h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase">
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">@{user.username} • Member since {user.joinedDate}</p>
            <p className="text-xs text-slate-300 mt-2 italic line-clamp-1">{user.bio}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('admin')}
            className="btn-neon-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-glow-cyan"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Console</span>
          </button>

          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="btn-neon-secondary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2"
          >
            <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* Dashboard Sub Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'overview'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Dashboard Overview
        </button>

        <button
          onClick={() => setActiveSubTab('favorites')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'favorites'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Saved & Favorites ({bookmarkedWebsites.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('history')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'history'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Recently Visited ({recentVisits.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('settings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'settings'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Preferences & Security</span>
        </button>
      </div>

      {/* Subtab 1: Overview */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl glass-card">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bookmarked Services</span>
              <p className="text-2xl font-black text-cyan-300 mt-1">{bookmarkedWebsites.length}</p>
            </div>
            <div className="p-4 rounded-2xl glass-card">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Browsing History</span>
              <p className="text-2xl font-black text-blue-400 mt-1">{recentVisits.length}</p>
            </div>
            <div className="p-4 rounded-2xl glass-card">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">APK Builds</span>
              <p className="text-2xl font-black text-purple-400 mt-1">2 Active</p>
            </div>
            <div className="p-4 rounded-2xl glass-card">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Security Status</span>
              <p className="text-2xl font-black text-emerald-400 mt-1">100% Secure</p>
            </div>
          </div>

          {/* Quick Favorites Row */}
          <div className="p-5 rounded-2xl glass-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-cyan-400" />
                <span>My Pinned Favorites</span>
              </h3>
              <button
                onClick={() => setActiveSubTab('favorites')}
                className="text-xs text-cyan-400 hover:underline"
              >
                View all ({bookmarkedWebsites.length})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {bookmarkedWebsites.slice(0, 3).map(site => (
                <div
                  key={site.id}
                  onClick={() => onSelectWebsite(site)}
                  className="p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 cursor-pointer flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <img src={site.logo} alt={site.name} className="w-7 h-7 object-contain" />
                    <span className="text-xs font-bold text-white group-hover:text-cyan-300">{site.name}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Favorites */}
      {activeSubTab === 'favorites' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-cyan-400" />
            <span>Saved Bookmarks</span>
          </h3>

          {bookmarkedWebsites.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarkedWebsites.map(site => (
                <div key={site.id} className="p-4 rounded-xl glass-card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={site.logo} alt={site.name} className="w-8 h-8 object-contain" />
                    <div>
                      <p className="text-xs font-bold text-white">{site.name}</p>
                      <p className="text-[10px] text-slate-400">{site.categoryLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.open(site.url, '_blank')}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-cyan-300"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleBookmark(site.id)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                      title="Remove Bookmark"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">No bookmarks saved yet. Click the bookmark icon on any website card to save it here.</p>
          )}
        </div>
      )}

      {/* Subtab 3: History */}
      {activeSubTab === 'history' && (
        <div className="p-5 rounded-2xl glass-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" />
              <span>Browsing & Usage Activity</span>
            </h3>
            {recentVisits.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-xs text-rose-400 hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            {recentVisits.map((item, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img src={item.logo} alt={item.name} className="w-6 h-6 object-contain" />
                  <div>
                    <span className="font-bold text-white">{item.name}</span>
                    <span className="text-slate-500 text-[10px] ml-2">({item.category})</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                  <span>{item.visitedAt}</span>
                  <button
                    onClick={() => window.open(item.url, '_blank')}
                    className="text-cyan-400 hover:text-cyan-300"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 4: Settings & Preferences */}
      {activeSubTab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Preferences */}
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>Language & Appearance</span>
            </h4>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <p className="text-xs font-bold text-white">Application Theme</p>
                <p className="text-[11px] text-slate-400">Toggle dark neon or light theme</p>
              </div>
              <button
                onClick={toggleTheme}
                className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-cyan-300 flex items-center gap-1.5"
              >
                {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
                <span className="capitalize">{theme}</span>
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <p className="text-xs font-bold text-white">Interface Language</p>
                <p className="text-[11px] text-slate-400">English / বাংলা দ্বিভাষিক সাপোর্ট</p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    language === 'en' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('bn')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    language === 'bn' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            </div>
          </div>

          {/* Account Security & Logout */}
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Account Security & Session</span>
            </h4>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-white">Email Verification</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                  Verified
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">{user.email}</p>
            </div>

            <div className="pt-2">
              <button
                onClick={logout}
                className="w-full py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out of Afjal Hub</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Edit Profile Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

    </div>
  );
};
