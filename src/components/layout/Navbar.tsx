import React, { useState } from 'react';
import { 
  Home, 
  LayoutGrid, 
  Layers, 
  Code2, 
  Users, 
  Search, 
  Moon, 
  Sun, 
  LogIn, 
  Rocket, 
  Menu, 
  ChevronDown, 
  User, 
  ShoppingBag,
  Sparkles,
  LogOut
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openSearch: () => void;
  openMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  openSearch,
  openMobileMenu
}) => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const { user, isAuthenticated, logout, openLogin, openRegister } = useAuth();
  const [servicesDropdown, setServicesDropdown] = useState(false);
  const [devToolsDropdown, setDevToolsDropdown] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 lg:px-8 pt-3 pb-2 transition-all duration-300">
      <div className="max-w-7xl mx-auto rounded-full glass-panel px-4 sm:px-6 py-2.5 flex items-center justify-between shadow-2xl border border-cyan-500/20 backdrop-blur-xl">
        
        {/* Brand Logo & Name */}
        <button 
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 group text-left focus:outline-none"
        >
          {/* Glowing Stylized Logo Icon */}
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-600 to-purple-600 p-[2px] shadow-glow-cyan transition-transform group-hover:scale-105 duration-300">
            <div className="w-full h-full bg-[#030712] rounded-[10px] flex items-center justify-center relative overflow-hidden">
              <span className="text-xl font-black bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                A
              </span>
              <div className="absolute inset-0 bg-cyan-400/10 blur-sm"></div>
            </div>
          </div>
          
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                Afjal Hub
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide hidden sm:block">
              All in One Platform
            </p>
          </div>
        </button>

        {/* Center Desktop Navigation Pill */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#060c1d]/80 px-2 py-1.5 rounded-full border border-blue-500/20 shadow-inner">
          {/* Home */}
          <button
            onClick={() => setActiveTab('home')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
              activeTab === 'home'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>{t('nav.home')}</span>
          </button>

          {/* All Services Dropdown */}
          <div className="relative" onMouseLeave={() => setServicesDropdown(false)}>
            <button
              onClick={() => { setActiveTab('directory'); setServicesDropdown(prev => !prev); }}
              onMouseEnter={() => setServicesDropdown(true)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                activeTab === 'directory'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>{t('nav.services')}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${servicesDropdown ? 'rotate-180 text-cyan-400' : ''}`} />
            </button>

            {servicesDropdown && (
              <div className="absolute top-full left-0 mt-2 w-56 rounded-2xl glass-panel p-2 shadow-2xl border border-cyan-500/30 animate-fadeIn">
                <button
                  onClick={() => { setActiveTab('directory'); setServicesDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300 flex items-center justify-between"
                >
                  <span>{language === 'bn' ? 'সকল ওয়েবসাইট ডিরেক্টরি' : 'All Websites Directory'}</span>
                  <span className="text-xs bg-cyan-500/20 text-cyan-300 px-1.5 py-0.5 rounded">40+</span>
                </button>
                <button
                  onClick={() => { setActiveTab('store'); setServicesDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-purple-500/10 hover:text-purple-300 flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <ShoppingBag className="w-3.5 h-3.5 text-purple-400" />
                    <span>Afjal Hub Store</span>
                  </span>
                  <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1 rounded">HOT</span>
                </button>
              </div>
            )}
          </div>

          {/* Categories */}
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
              activeTab === 'categories'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{t('nav.categories')}</span>
          </button>

          {/* Developer Tools */}
          <div className="relative" onMouseLeave={() => setDevToolsDropdown(false)}>
            <button
              onClick={() => { setActiveTab('devtools'); setDevToolsDropdown(prev => !prev); }}
              onMouseEnter={() => setDevToolsDropdown(true)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                activeTab === 'devtools' || activeTab.startsWith('dev-')
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span>{t('nav.devtools')}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${devToolsDropdown ? 'rotate-180 text-cyan-400' : ''}`} />
            </button>

            {devToolsDropdown && (
              <div className="absolute top-full left-0 mt-2 w-64 rounded-2xl glass-panel p-2 shadow-2xl border border-cyan-500/30 animate-fadeIn">
                <button
                  onClick={() => { setActiveTab('dev-website-analyzer'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#171717] bg-[#FFC928] hover:bg-[#F4B400] font-bold flex items-center justify-between mb-1"
                >
                  <span>Website Analyzer & API Inspector</span>
                  <span className="text-[10px] bg-[#171717] text-[#FFC928] px-1.5 py-0.2 rounded font-black">NEW</span>
                </button>
                <button
                  onClick={() => { setActiveTab('dev-github-to-apk'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300 flex items-center justify-between"
                >
                  <span>GitHub Store (APKs)</span>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-1 rounded">APK</span>
                </button>
                <button
                  onClick={() => { setActiveTab('dev-html-to-apk'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-blue-500/10 hover:text-blue-300 flex items-center justify-between"
                >
                  <span>HTML to APK Studio</span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1 rounded">ZIP</span>
                </button>
                <button
                  onClick={() => { setActiveTab('dev-html-to-webapp'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-purple-500/10 hover:text-purple-300 flex items-center justify-between"
                >
                  <span>HTML to Web App (PWA)</span>
                  <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1 rounded">PWA</span>
                </button>
                <button
                  onClick={() => { setActiveTab('dev-html-to-website'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-300 flex items-center justify-between"
                >
                  <span>HTML to Website Preview</span>
                </button>
                <button
                  onClick={() => { setActiveTab('dev-code-editor'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-pink-500/10 hover:text-pink-300 flex items-center justify-between"
                >
                  <span>Live Code Playground</span>
                  <span className="text-[10px] bg-pink-500/20 text-pink-300 px-1 rounded">IDE</span>
                </button>
                <button
                  onClick={() => { setActiveTab('dev-pdf-studio'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300 flex items-center justify-between"
                >
                  <span>PDF Studio & Viewer</span>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-1 rounded">PDF</span>
                </button>
                <button
                  onClick={() => { setActiveTab('dev-image-studio'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-blue-500/10 hover:text-blue-300 flex items-center justify-between"
                >
                  <span>Picture Tools (Resize & BG)</span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1 rounded">IMG</span>
                </button>
                <button
                  onClick={() => { setActiveTab('dev-voice-studio'); setDevToolsDropdown(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-purple-500/10 hover:text-purple-300 flex items-center justify-between"
                >
                  <span>Voice AI & Voice Clone</span>
                  <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1 rounded">VOICE</span>
                </button>
              </div>
            )}
          </div>

          {/* About Us */}
          <button
            onClick={() => setActiveTab('about')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
              activeTab === 'about'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t('nav.about')}</span>
          </button>
        </nav>

        {/* Right Actions: Search, Theme, Lang, Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Instant Search Icon */}
          <button
            onClick={openSearch}
            aria-label="Search"
            className="w-9 h-9 rounded-full bg-slate-900/80 border border-slate-700/60 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 flex items-center justify-center transition-all duration-200 hover:shadow-glow-cyan"
            title="Search (Ctrl + K)"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            className="w-9 h-9 rounded-full bg-slate-900/80 border border-slate-700/60 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 flex items-center justify-center transition-all duration-200"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Moon className="w-4 h-4 text-cyan-300" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>

          {/* Language Switcher Badge */}
          <button
            onClick={toggleLanguage}
            className="px-2.5 py-1 rounded-full text-xs font-bold border border-blue-500/30 bg-blue-500/10 text-cyan-300 hover:bg-blue-500/20 transition-colors"
            title="Toggle Language"
          >
            {language === 'bn' ? 'BN' : 'EN'}
          </button>

          {/* User Section (Logged in vs Guest) */}
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdown(prev => !prev)}
                className="flex items-center gap-2 p-1 rounded-full border border-cyan-500/40 hover:border-cyan-400 transition-all focus:outline-none"
              >
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="text-xs font-semibold text-slate-200 hidden md:inline pr-1">
                  {user.fullName.split(' ')[0]}
                </span>
              </button>

              {userDropdown && (
                <div 
                  className="absolute right-0 top-full mt-2 w-52 rounded-2xl glass-panel p-2 shadow-2xl border border-cyan-500/30 animate-fadeIn z-50"
                  onMouseLeave={() => setUserDropdown(false)}
                >
                  <div className="px-3 py-2 border-b border-slate-800">
                    <p className="text-xs font-bold text-white truncate">{user.fullName}</p>
                    <p className="text-[11px] text-slate-400 truncate">@{user.username}</p>
                  </div>
                  <button
                    onClick={() => { setActiveTab('dashboard'); setUserDropdown(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300 flex items-center gap-2 mt-1"
                  >
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{t('nav.dashboard')}</span>
                  </button>
                  <button
                    onClick={() => { logout(); setUserDropdown(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={openLogin}
                className="px-3.5 py-1.5 rounded-full text-sm font-semibold text-slate-200 hover:text-white hover:bg-slate-800/80 transition-colors flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4 text-slate-400" />
                <span>{t('nav.login')}</span>
              </button>

              <button
                onClick={openRegister}
                className="btn-neon-primary px-4 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5 shadow-glow-cyan"
              >
                <Rocket className="w-3.5 h-3.5 animate-pulse" />
                <span>{t('nav.signup')}</span>
              </button>
            </div>
          )}

          {/* Mobile Hamburger Button */}
          <button
            onClick={openMobileMenu}
            aria-label="Open mobile menu"
            className="lg:hidden w-9 h-9 rounded-xl bg-slate-900/80 border border-slate-700/60 text-slate-200 flex items-center justify-center hover:border-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

      </div>
    </header>
  );
};
