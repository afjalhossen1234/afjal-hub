import React from 'react';
import { 
  X, 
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
  ShoppingBag, 
  ChevronRight,
  Shield,
  User,
  LogOut
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openSearch: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  openSearch
}) => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const { user, isAuthenticated, logout, openLogin, openRegister } = useAuth();

  if (!isOpen) return null;

  const navigateTo = (tab: string) => {
    setActiveTab(tab);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Dark backdrop blur */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Drawer content matching reference image right mock-up */}
      <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-[#050B18] border-l border-blue-500/30 p-5 flex flex-col justify-between shadow-2xl z-10 overflow-y-auto">
        <div>
          {/* Mobile Header Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 p-[1.5px] shadow-glow-cyan">
                <div className="w-full h-full bg-[#030712] rounded-[6px] flex items-center justify-center">
                  <span className="text-base font-black text-cyan-300">A</span>
                </div>
              </div>
              <div>
                <span className="text-sm font-bold text-white">Afjal Hub</span>
                <p className="text-[9px] text-slate-400">All in One Platform</p>
              </div>
            </div>

            {/* Quick Actions & Close */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => { onClose(); openSearch(); }}
                className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700/80 text-slate-300 flex items-center justify-center"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={toggleTheme}
                className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700/80 text-cyan-300 flex items-center justify-center"
              >
                {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              </button>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Centered Glowing Brand Mark like in reference image */}
          <div className="my-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 p-[2px] shadow-glow-cyan mb-2">
              <div className="w-full h-full bg-[#030712] rounded-[14px] flex items-center justify-center">
                <span className="text-3xl font-black bg-gradient-to-br from-cyan-300 to-purple-400 bg-clip-text text-transparent">
                  A
                </span>
              </div>
            </div>
            <h3 className="text-lg font-extrabold text-white">Afjal Hub</h3>
            <p className="text-xs text-slate-400">All in One Platform</p>
          </div>

          {/* Nav List */}
          <div className="space-y-1.5">
            {/* Home */}
            <button
              onClick={() => navigateTo('home')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'home'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Home className="w-4 h-4" />
                <span>{t('nav.home')}</span>
              </div>
            </button>

            {/* All Services */}
            <button
              onClick={() => navigateTo('directory')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'directory'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <LayoutGrid className="w-4 h-4 text-cyan-400" />
                <span>{t('nav.services')}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            {/* Categories */}
            <button
              onClick={() => navigateTo('categories')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'categories'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-blue-400" />
                <span>{t('nav.categories')}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            {/* Developer Tools */}
            <button
              onClick={() => navigateTo('devtools')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'devtools' || activeTab.startsWith('dev-')
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Code2 className="w-4 h-4 text-purple-400" />
                <span>{t('nav.devtools')}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            {/* Afjal Hub Store */}
            <button
              onClick={() => navigateTo('store')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'store'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-pink-400" />
                <span>{t('nav.store')}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            {/* About Us */}
            <button
              onClick={() => navigateTo('about')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'about'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>{t('nav.about')}</span>
              </div>
            </button>

            {/* Language Switch */}
            <div className="pt-2">
              <button
                onClick={toggleLanguage}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs bg-slate-900 border border-slate-800 text-slate-300"
              >
                <span>Language / ভাষা</span>
                <span className="font-bold text-cyan-400">{language === 'bn' ? 'বাংলা' : 'English'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Auth Section */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          {isAuthenticated && user ? (
            <>
              <button
                onClick={() => navigateTo('dashboard')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-white"
              >
                <div className="flex items-center gap-2.5">
                  <img src={user.avatarUrl} alt={user.fullName} className="w-8 h-8 rounded-full object-cover" />
                  <div className="text-left">
                    <p className="text-xs font-bold truncate">{user.fullName}</p>
                    <p className="text-[10px] text-cyan-300">My Dashboard</p>
                  </div>
                </div>
                <User className="w-4 h-4 text-cyan-400" />
              </button>

              <button
                onClick={() => { logout(); onClose(); }}
                className="w-full py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => { onClose(); openLogin(); }}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-slate-200 bg-slate-900 border border-slate-800 hover:bg-slate-800 flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{t('nav.login')}</span>
              </button>

              <button
                onClick={() => { onClose(); openRegister(); }}
                className="w-full btn-neon-primary py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
              >
                <Rocket className="w-4 h-4" />
                <span>{t('nav.signup')} 🚀</span>
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
