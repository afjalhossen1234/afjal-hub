import React from 'react';
import { 
  Users, 
  Globe, 
  Layers, 
  Wrench, 
  ShoppingBag, 
  Download, 
  Github, 
  CheckCircle2, 
  XCircle, 
  TrendingUp, 
  Clock, 
  ShieldAlert,
  ArrowUpRight,
  Activity,
  Cpu,
  Smartphone
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { MiniAreaChart, MiniBarChart, DonutGaugeChart } from '../charts/SimpleCharts';
import { DOWNLOAD_ANALYTICS_DATA } from '../../../data/adminInitialData';

export const AdminDashboard: React.FC<{ onNavigateTab: (tab: string) => void }> = ({ onNavigateTab }) => {
  const { 
    websites, 
    categories, 
    storeApps, 
    devTools, 
    managedUsers, 
    buildQueue, 
    reports, 
    auditLogs 
  } = useAdmin();

  // Metrics Calculations
  const totalUsers = managedUsers.length;
  const activeUsers = managedUsers.filter(u => u.status === 'active').length;
  const totalWebsites = websites.length;
  const totalCategories = categories.length;
  const totalDevTools = devTools.length;
  const totalApps = storeApps.length;
  const totalDownloads = '442.5K';
  const totalRepos = 3;
  const successfulBuilds = buildQueue.filter(b => b.status === 'completed').length;
  const failedBuilds = buildQueue.filter(b => b.status === 'failed').length;

  const statCards = [
    { title: 'Total Users', value: totalUsers, change: '+18% this month', icon: <Users className="w-5 h-5 text-cyan-400" />, tab: 'users' },
    { title: 'Active Users', value: activeUsers, change: '92% retention rate', icon: <Activity className="w-5 h-5 text-emerald-400" />, tab: 'users' },
    { title: 'Total Websites', value: totalWebsites, change: '40+ verified portals', icon: <Globe className="w-5 h-5 text-blue-400" />, tab: 'websites' },
    { title: 'Total Categories', value: totalCategories, change: 'Fully indexed', icon: <Layers className="w-5 h-5 text-purple-400" />, tab: 'categories' },
    { title: 'Developer Tools', value: totalDevTools, change: '5 studios online', icon: <Wrench className="w-5 h-5 text-amber-400" />, tab: 'devtools' },
    { title: 'Store Applications', value: totalApps, change: 'Curated & scanned', icon: <ShoppingBag className="w-5 h-5 text-pink-400" />, tab: 'store' },
    { title: 'Total Downloads', value: totalDownloads, change: '+32% weekly increase', icon: <Download className="w-5 h-5 text-cyan-300" />, tab: 'analytics' },
    { title: 'Connected Repos', value: totalRepos, change: 'GitHub API active', icon: <Github className="w-5 h-5 text-slate-300" />, tab: 'github' },
    { title: 'Successful Builds', value: successfulBuilds, change: '91% pass rate', icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />, tab: 'apk-builds' },
    { title: 'Failed Builds', value: failedBuilds, change: 'Logged & isolated', icon: <XCircle className="w-5 h-5 text-rose-400" />, tab: 'apk-builds' }
  ];

  const buildStatusSlices = [
    { label: 'Completed', count: successfulBuilds, color: '#10b981' },
    { label: 'Building / Queued', count: buildQueue.filter(b => b.status === 'building' || b.status === 'queued').length, color: '#00f5ff' },
    { label: 'Failed', count: failedBuilds, color: '#f43f5e' }
  ];

  const categoryBarData = categories.slice(1, 7).map(c => ({
    label: c.name,
    value: c.count,
    color: '#3b82f6'
  }));

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Afjal Hub Central Overview
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Platform Operations Dashboard</h1>
          <p className="text-xs text-slate-400 mt-0.5">Real-time statistics across web directory, developer pipelines, store applications & user security.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('apk-builds')}
            className="btn-neon-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-glow-cyan"
          >
            <Cpu className="w-4 h-4" />
            <span>Monitor Build Queue</span>
          </button>
        </div>
      </div>

      {/* 10 Statistics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            onClick={() => onNavigateTab(card.tab)}
            className="glass-card rounded-2xl p-4 cursor-pointer hover:border-cyan-400/50 hover:shadow-glow-cyan transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate max-w-[100px]">{card.title}</span>
              <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                {card.icon}
              </div>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-black text-white font-mono">{card.value}</p>
              <p className="text-[10px] text-cyan-300 mt-1 flex items-center gap-1 truncate">
                <ArrowUpRight className="w-3 h-3 flex-shrink-0" />
                <span>{card.change}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts & Diagnostics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Download Analytics Area Chart */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span>Verified Download Growth Analytics</span>
                </h3>
                <p className="text-[11px] text-slate-400">7-Day Trajectory derived from backend binary delivery tracking</p>
              </div>

              <button
                onClick={() => onNavigateTab('analytics')}
                className="text-xs text-cyan-400 hover:underline"
              >
                Deep Report →
              </button>
            </div>

            <MiniAreaChart
              data={DOWNLOAD_ANALYTICS_DATA.daily.map(d => ({ label: d.date, value: d.count }))}
              color="#00f5ff"
              height={190}
            />
          </div>

          {/* Category Distribution Bar Chart */}
          <div className="p-5 rounded-2xl glass-card space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-400" />
                <span>Websites by Category Volume</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">42 Total Listings</span>
            </div>

            <MiniBarChart data={categoryBarData} height={150} />
          </div>
        </div>

        {/* Right Column: Build Pipeline Gauge & Recent Activity Log */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* APK Build Pipeline Status Gauge */}
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Smartphone className="w-4 h-4 text-purple-400" />
              <span>APK Build Health Status</span>
            </h3>

            <DonutGaugeChart slices={buildStatusSlices} size={150} />
          </div>

          {/* Recent Audit & System Activities */}
          <div className="p-5 rounded-2xl glass-card space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Recent Platform Audits</span>
              </h3>
              <button
                onClick={() => onNavigateTab('settings')}
                className="text-xs text-cyan-400 hover:underline"
              >
                View all
              </button>
            </div>

            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {auditLogs.slice(0, 4).map(log => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-bold text-cyan-300">{log.action}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{log.timestamp.split(' ')[1] || log.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">{log.target}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
