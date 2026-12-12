import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { MobileDrawer } from './components/layout/MobileDrawer';
import { Footer } from './components/layout/Footer';
import { SearchModal } from './components/layout/SearchModal';
import { HeroSection } from './components/hero/HeroSection';
import { HomeContent } from './components/home/HomeContent';
import { WebsiteGrid } from './components/directory/WebsiteGrid';
import { WebsiteDetailModal } from './components/directory/WebsiteDetailModal';
import { InAppBrowserModal } from './components/directory/InAppBrowserModal';
import { DevToolsHome } from './components/devtools/DevToolsHome';
import { StoreHome } from './components/store/StoreHome';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { 
  AboutPage, 
  ContactPage, 
  PrivacyPage, 
  TermsPage, 
  HelpCenterPage 
} from './components/pages/InfoPages';
import { LoginModal } from './components/auth/LoginModal';
import { RegisterModal } from './components/auth/RegisterModal';
import { EmailVerifyModal } from './components/auth/EmailVerifyModal';
import { ForgotPasswordModal } from './components/auth/ForgotPasswordModal';
import { CategoryId, WebsiteItem } from './types/website';
import { useAdmin } from './context/AdminContext';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLogin } from './components/admin/AdminLogin';

export const App: React.FC = () => {
  const { isAdminLoggedIn } = useAdmin();
  const [isAdminView, setIsAdminView] = useState<boolean>(() => {
    return window.location.hash === '#admin' || window.location.pathname.startsWith('/admin');
  });

  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedWebsite, setSelectedWebsite] = useState<WebsiteItem | null>(null);
  const [browserWebsite, setBrowserWebsite] = useState<WebsiteItem | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  // Hash route listener
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin' || window.location.pathname.startsWith('/admin')) {
        setIsAdminView(true);
      } else {
        setIsAdminView(false);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleHeroSearch = (query: string) => {
    setSearchFilter(query);
    setActiveTab('directory');
  };

  const handleSelectCategory = (cat: CategoryId) => {
    setSelectedCategory(cat);
    if (activeTab !== 'directory') {
      setActiveTab('directory');
    }
  };

  const handleSelectDevTool = (toolId: string) => {
    setActiveTab(`dev-${toolId}`);
  };

  const handleNavigateTab = (tab: string) => {
    if (tab === 'admin') {
      window.location.hash = 'admin';
      setIsAdminView(true);
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitAdmin = () => {
    setIsAdminView(false);
    window.location.hash = '';
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // IF ADMIN ROUTE ACTIVE: Render Protected Admin Environment
  if (isAdminView) {
    if (!isAdminLoggedIn) {
      return <AdminLogin onReturnToUserPanel={handleExitAdmin} />;
    }
    return <AdminLayout onReturnToUserPanel={handleExitAdmin} />;
  }

  // ELSE: USER PANEL (100% Preserved)
  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col justify-between relative selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Background Star Ambient Glow Orbs */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-10 w-[420px] h-[420px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none -z-10" />
      <div className="fixed top-1/2 right-1/3 w-80 h-80 bg-cyan-500/10 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* Main Top Header & Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleNavigateTab}
        openSearch={() => setIsSearchOpen(true)}
        openMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      {/* Main Page Body */}
      <main className="flex-1 w-full">
        {/* TAB: HOME */}
        {activeTab === 'home' && (
          <div>
            <HeroSection
              onSearchSubmit={handleHeroSearch}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
            />
            <HomeContent
              onSelectCategory={handleSelectCategory}
              onNavigateTab={handleNavigateTab}
              onOpenWebsiteDetails={(site) => setSelectedWebsite(site)}
            />
          </div>
        )}

        {/* TAB: ALL SERVICES / DIRECTORY */}
        {activeTab === 'directory' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <WebsiteGrid
              title="All Websites & Online Services"
              subtitle="Explore verified platforms, converters, AI models and developer portals"
              initialCategory={selectedCategory}
              searchFilter={searchFilter}
            />
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <WebsiteGrid
              title="Category Explorer"
              subtitle="Filter and browse by specific technology disciplines"
              initialCategory="all"
            />
          </div>
        )}

        {/* TAB: DEVELOPER TOOLS */}
        {activeTab === 'devtools' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="all" />
          </div>
        )}
        {activeTab === 'dev-github-to-apk' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="github-to-apk" />
          </div>
        )}
        {activeTab === 'dev-html-to-apk' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="html-to-apk" />
          </div>
        )}
        {activeTab === 'dev-html-to-webapp' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="html-to-webapp" />
          </div>
        )}
        {activeTab === 'dev-html-to-website' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="html-to-website" />
          </div>
        )}
        {activeTab === 'dev-code-editor' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="code-editor" />
          </div>
        )}
        {activeTab === 'dev-pdf-studio' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="pdf-studio" />
          </div>
        )}
        {activeTab === 'dev-image-studio' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="image-studio" />
          </div>
        )}
        {activeTab === 'dev-voice-studio' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="voice-studio" />
          </div>
        )}
        {activeTab === 'dev-website-analyzer' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <DevToolsHome initialTool="website-analyzer" />
          </div>
        )}

        {/* TAB: STORE */}
        {activeTab === 'store' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <StoreHome />
          </div>
        )}

        {/* TAB: USER DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <UserDashboard
              onSelectWebsite={(site) => setSelectedWebsite(site)}
              onNavigateTab={handleNavigateTab}
            />
          </div>
        )}

        {/* TAB: ABOUT US */}
        {activeTab === 'about' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <AboutPage />
          </div>
        )}

        {/* TAB: CONTACT US */}
        {activeTab === 'contact' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <ContactPage />
          </div>
        )}

        {/* TAB: PRIVACY POLICY */}
        {activeTab === 'privacy' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <PrivacyPage />
          </div>
        )}

        {/* TAB: TERMS */}
        {activeTab === 'terms' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <TermsPage />
          </div>
        )}

        {/* TAB: HELP CENTER */}
        {activeTab === 'help' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <HelpCenterPage />
          </div>
        )}
      </main>

      {/* Global Footer */}
      <Footer onNavigateTab={handleNavigateTab} />

      {/* Mobile Drawer */}
      <MobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        activeTab={activeTab}
        setActiveTab={handleNavigateTab}
        openSearch={() => setIsSearchOpen(true)}
      />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectWebsite={(site) => setSelectedWebsite(site)}
        onSelectDevTool={(toolId) => handleSelectDevTool(toolId)}
      />

      {/* Website Details Modal */}
      <WebsiteDetailModal
        site={selectedWebsite}
        onClose={() => setSelectedWebsite(null)}
        onSelectRelated={(site) => setSelectedWebsite(site)}
        onOpenBrowser={(site) => setBrowserWebsite(site)}
      />

      {/* In-App Browser Modal */}
      <InAppBrowserModal
        site={browserWebsite}
        onClose={() => setBrowserWebsite(null)}
      />

      {/* Authentication Modals */}
      <LoginModal />
      <RegisterModal />
      <EmailVerifyModal />
      <ForgotPasswordModal />

    </div>
  );
};
