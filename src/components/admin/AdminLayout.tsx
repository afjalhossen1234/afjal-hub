import React, { useState } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { AdminDashboard } from './pages/AdminDashboard';
import { WebsiteManagement } from './pages/WebsiteManagement';
import { CategoryManagement } from './pages/CategoryManagement';
import { UserManagement } from './pages/UserManagement';
import { GitHubManagement } from './pages/GitHubManagement';
import { ApkBuildManagement } from './pages/ApkBuildManagement';
import { StoreManagement } from './pages/StoreManagement';
import { DownloadAnalytics } from './pages/DownloadAnalytics';
import { DevToolsManagement } from './pages/DevToolsManagement';
import { ReportsMonitoring } from './pages/ReportsMonitoring';
import { AdminSettings } from './pages/AdminSettings';

interface AdminLayoutProps {
  onReturnToUserPanel: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ onReturnToUserPanel }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#02050E] text-slate-100 flex overflow-x-hidden">
      
      {/* Desktop Sidebar (Fixed Left) */}
      <div className="hidden lg:block w-64 flex-shrink-0 fixed inset-y-0 left-0 z-40">
        <AdminSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onReturnToUserPanel={onReturnToUserPanel}
        />
      </div>

      {/* Mobile Sidebar Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-64 z-10 shadow-2xl">
            <AdminSidebar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onReturnToUserPanel={onReturnToUserPanel}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content Workspace (Offset by sidebar width on desktop) */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        
        {/* Admin Header */}
        <AdminHeader
          onToggleMobileMenu={() => setIsMobileSidebarOpen(true)}
          onReturnToUserPanel={onReturnToUserPanel}
          onNavigateTab={setActiveTab}
        />

        {/* Dynamic Page Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && <AdminDashboard onNavigateTab={setActiveTab} />}
          {activeTab === 'websites' && <WebsiteManagement />}
          {activeTab === 'categories' && <CategoryManagement />}
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'github' && <GitHubManagement />}
          {activeTab === 'apk-builds' && <ApkBuildManagement />}
          {activeTab === 'store' && <StoreManagement />}
          {activeTab === 'analytics' && <DownloadAnalytics />}
          {activeTab === 'devtools' && <DevToolsManagement />}
          {activeTab === 'reports' && <ReportsMonitoring />}
          {activeTab === 'settings' && <AdminSettings />}
        </main>

        {/* Admin Minimal Footer */}
        <footer className="border-t border-slate-800/80 px-6 py-4 text-center text-xs text-slate-500 font-mono">
          Afjal Hub Central Controller • Protected by RBAC & Session Security Tokens
        </footer>

      </div>

    </div>
  );
};
