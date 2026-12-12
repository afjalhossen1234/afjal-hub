import React, { useState } from 'react';
import { 
  Menu, 
  Search, 
  Bell, 
  ExternalLink, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  X,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

interface AdminHeaderProps {
  onToggleMobileMenu: () => void;
  onReturnToUserPanel: () => void;
  onNavigateTab: (tab: string) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onToggleMobileMenu,
  onReturnToUserPanel,
  onNavigateTab
}) => {
  const { adminUser, reports, buildQueue, siteSettings } = useAdmin();
  const [showNotifications, setShowNotifications] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');

  const pendingReports = reports.filter(r => r.status === 'pending');
  const recentBuilds = buildQueue.slice(0, 3);

  return (
    <header className="sticky top-0 z-30 bg-[#030614]/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 select-none">
      
      {/* Left Mobile Menu Toggle & Breadcrumb / Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Admin Search Bar */}
        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={headerSearch}
            onChange={(e) => setHeaderSearch(e.target.value)}
            placeholder="Search websites, users, apps, builds (e.g. 'afjal', 'apk')..."
            className="w-full pl-9 pr-3 py-1.5 bg-[#070e24] border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Right Actions: System Badge, Notifications, User View Switch, Admin Badge */}
      <div className="flex items-center gap-3">
        
        {/* System Health Status Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Core Online • Isolated Build Env</span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700"
          >
            <Bell className="w-4 h-4" />
            {pendingReports.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                {pendingReports.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div 
              className="absolute right-0 top-full mt-2 w-80 rounded-2xl bg-[#070e24] border border-cyan-500/30 shadow-2xl p-4 z-50 animate-fadeIn"
              onMouseLeave={() => setShowNotifications(false)}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                <span className="text-xs font-bold text-white">System Events & Reports</span>
                <span className="text-[10px] text-cyan-400 font-mono">{pendingReports.length} Pending</span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {pendingReports.map(rep => (
                  <div
                    key={rep.id}
                    onClick={() => { onNavigateTab('reports'); setShowNotifications(false); }}
                    className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 cursor-pointer text-xs"
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-rose-300 truncate">{rep.targetTitle}</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 uppercase">{rep.severity}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{rep.reason}</p>
                  </div>
                ))}

                {recentBuilds.map(b => (
                  <div
                    key={b.id}
                    onClick={() => { onNavigateTab('apk-builds'); setShowNotifications(false); }}
                    className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 cursor-pointer text-xs"
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-cyan-300 truncate">{b.appName}</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 uppercase">{b.status}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono">ID: {b.id} • {b.requestedBy}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Shortcut to User View */}
        <button
          onClick={onReturnToUserPanel}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-neon-secondary text-xs font-semibold"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>User Platform</span>
        </button>

      </div>
    </header>
  );
};
