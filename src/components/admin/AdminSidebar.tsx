import React from 'react';
import { 
  LayoutDashboard, 
  Globe, 
  Layers, 
  Users, 
  Github, 
  Smartphone, 
  ShoppingBag, 
  TrendingUp, 
  Wrench, 
  ShieldAlert, 
  Settings, 
  LogOut,
  ChevronRight,
  Sparkles,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  count?: number;
  badge?: string;
  badgeColor?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onReturnToUserPanel: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  onReturnToUserPanel,
  isMobileOpen,
  onCloseMobile
}) => {
  const { adminUser, adminLogout, websites, storeApps, buildQueue, reports, managedUsers } = useAdmin();

  const pendingReportsCount = reports.filter(r => r.status === 'pending').length;
  const activeBuildsCount = buildQueue.filter(b => b.status === 'building' || b.status === 'queued').length;
  const deleteRequestsCount = managedUsers.filter(u => u.deleteRequested).length;

  const navGroups: NavGroup[] = [
    {
      title: 'COMMAND',
      items: [
        { id: 'dashboard', label: 'Dashboard Overview', icon: <LayoutDashboard className="w-4 h-4" /> }
      ]
    },
    {
      title: 'CONTENT & DIRECTORY',
      items: [
        { id: 'websites', label: 'Website Directory', icon: <Globe className="w-4 h-4" />, count: websites.length },
        { id: 'categories', label: 'Categories', icon: <Layers className="w-4 h-4" /> },
        { id: 'store', label: 'Store Applications', icon: <ShoppingBag className="w-4 h-4" />, count: storeApps.length }
      ]
    },
    {
      title: 'DEVELOPER SUITE',
      items: [
        { id: 'devtools', label: 'Developer Tools', icon: <Wrench className="w-4 h-4" /> },
        { id: 'github', label: 'GitHub Repositories', icon: <Github className="w-4 h-4" /> },
        { 
          id: 'apk-builds', 
          label: 'APK Build Pipeline', 
          icon: <Smartphone className="w-4 h-4" />, 
          badge: activeBuildsCount > 0 ? `${activeBuildsCount} ACTIVE` : undefined,
          badgeColor: 'bg-cyan-500/20 text-cyan-300'
        }
      ]
    },
    {
      title: 'USERS & MONITORING',
      items: [
        { 
          id: 'users', 
          label: 'User Management', 
          icon: <Users className="w-4 h-4" />,
          badge: deleteRequestsCount > 0 ? `${deleteRequestsCount} REQ` : undefined,
          badgeColor: 'bg-amber-500/20 text-amber-300'
        },
        { id: 'analytics', label: 'Download Analytics', icon: <TrendingUp className="w-4 h-4" /> },
        { 
          id: 'reports', 
          label: 'Reports & Audits', 
          icon: <ShieldAlert className="w-4 h-4" />,
          badge: pendingReportsCount > 0 ? `${pendingReportsCount}` : undefined,
          badgeColor: 'bg-rose-500/20 text-rose-300'
        }
      ]
    },
    {
      title: 'SYSTEM CONFIG',
      items: [
        { id: 'settings', label: 'Admin Settings', icon: <Settings className="w-4 h-4" /> }
      ]
    }
  ];

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside className="w-64 bg-[#040817] border-r border-slate-800 flex flex-col justify-between h-full select-none">
      
      {/* Top Header Logo */}
      <div>
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 via-blue-600 to-purple-600 p-[2px] shadow-glow-cyan">
              <div className="w-full h-full bg-[#030712] rounded-[9px] flex items-center justify-center">
                <span className="text-base font-black text-cyan-300">A</span>
              </div>
            </div>
            <div>
              <span className="text-sm font-black text-white flex items-center gap-1.5">
                Afjal Hub
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-mono">ADMIN</span>
              </span>
              <p className="text-[10px] text-slate-400 font-mono">Infrastructure Console</p>
            </div>
          </div>
        </div>

        {/* Navigation Items List */}
        <div className="p-3 space-y-6 overflow-y-auto max-h-[calc(100vh-210px)] scrollbar-none">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 px-3 tracking-wider font-mono">
                {group.title}
              </span>
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600/40 to-cyan-500/30 text-white border border-cyan-400/50 shadow-glow-cyan'
                        : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={isActive ? 'text-cyan-300' : 'text-slate-400'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.count !== undefined && (
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.2 rounded">
                          {item.count}
                        </span>
                      )}
                      {item.badge && (
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full ${item.badgeColor || 'bg-slate-800 text-slate-300'}`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Footer User Info & Exit */}
      <div className="p-4 border-t border-slate-800/80 bg-[#02050E]/80 space-y-2">
        <button
          onClick={onReturnToUserPanel}
          className="w-full flex items-center justify-between p-2 rounded-xl text-xs text-cyan-300 bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-500/20 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open User Panel</span>
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <img
              src={adminUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80'}
              alt="Admin"
              className="w-7 h-7 rounded-lg object-cover border border-cyan-400/40"
            />
            <div className="truncate">
              <p className="text-xs font-bold text-white truncate max-w-[100px]">{adminUser?.name || 'Administrator'}</p>
              <p className="text-[10px] text-cyan-400 uppercase font-mono">{adminUser?.role || 'Super Admin'}</p>
            </div>
          </div>

          <button
            onClick={adminLogout}
            title="Secure Logout"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

    </aside>
  );
};
