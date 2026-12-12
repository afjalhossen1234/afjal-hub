import React, { useState } from 'react';
import { 
  TrendingUp, 
  Download, 
  Calendar, 
  ShieldCheck, 
  Smartphone, 
  ArrowUpRight, 
  CheckCircle2, 
  BarChart3,
  HardDrive
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { MiniAreaChart, MiniBarChart } from '../charts/SimpleCharts';
import { DOWNLOAD_ANALYTICS_DATA } from '../../../data/adminInitialData';

export const DownloadAnalytics: React.FC = () => {
  const { storeApps } = useAdmin();
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const chartData = DOWNLOAD_ANALYTICS_DATA[timeframe].map(d => ({
    label: d.date,
    value: d.count
  }));

  const appLeaderboard = [
    { name: 'CyberVault 2FA & Password Guard', category: 'Security', downloads: 210000, size: '9.2 MB', pct: '47%' },
    { name: 'Afjal Hub Official App', category: 'Productivity', downloads: 154000, size: '12.4 MB', pct: '35%' },
    { name: 'Neon Code Runner', category: 'Developer Tools', downloads: 88000, size: '18.7 MB', pct: '20%' },
    { name: 'PromptMaster AI Studio', category: 'AI Tools', downloads: 42000, size: '14.1 MB', pct: '9%' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Telemetry & Binary Distribution
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Download Analytics & Bandwidth Telemetry</h1>
          <p className="text-xs text-slate-400 mt-0.5">Real-time metrics validated through backend HTTP 206 / Range byte-transfer acknowledgment.</p>
        </div>

        {/* Backend Verification Notice */}
        <div className="p-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-slate-300 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span className="text-[11px] font-mono">Verified Delivery: Non-Click Metric Engine</span>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl glass-card">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Total Verified Downloads</span>
          <p className="text-2xl font-black text-cyan-300 mt-1 font-mono">494,000</p>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1">
            <ArrowUpRight className="w-3 h-3" /> +24.8% vs last month
          </span>
        </div>

        <div className="p-4 rounded-2xl glass-card">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Daily Downloads (Today)</span>
          <p className="text-2xl font-black text-blue-400 mt-1 font-mono">3,450</p>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1">
            <ArrowUpRight className="w-3 h-3" /> +12% today
          </span>
        </div>

        <div className="p-4 rounded-2xl glass-card">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Weekly Volume</span>
          <p className="text-2xl font-black text-purple-400 mt-1 font-mono">24,200</p>
          <span className="text-[10px] text-slate-400 mt-1 block">Week 4 active</span>
        </div>

        <div className="p-4 rounded-2xl glass-card">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Bandwidth Consumed</span>
          <p className="text-2xl font-black text-emerald-400 mt-1 font-mono">5.82 TB</p>
          <span className="text-[10px] text-slate-400 mt-1 block">Cloudflare CDN Edge</span>
        </div>
      </div>

      {/* Main Chart Section */}
      <div className="p-6 rounded-3xl glass-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Download Ingestion & Verified Deliveries</span>
            </h3>
            <p className="text-[11px] text-slate-400">Counts increment exclusively upon complete APK binary transmission</p>
          </div>

          {/* Timeframe Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setTimeframe('daily')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                timeframe === 'daily' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setTimeframe('weekly')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                timeframe === 'weekly' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setTimeframe('monthly')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                timeframe === 'monthly' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        <MiniAreaChart
          data={chartData}
          color="#00f5ff"
          height={210}
        />
      </div>

      {/* Leaderboard Table */}
      <div className="rounded-2xl glass-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
          <Smartphone className="w-4 h-4 text-pink-400" />
          <span>Top Downloaded Applications Leaderboard</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2 font-semibold">Rank & Application</th>
                <th className="pb-2 font-semibold">Category</th>
                <th className="pb-2 font-semibold">Package Size</th>
                <th className="pb-2 font-semibold">Verified Downloads</th>
                <th className="pb-2 font-semibold text-right">Share of Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {appLeaderboard.map((app, idx) => (
                <tr key={idx} className="text-slate-300">
                  <td className="py-3 font-bold text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-[10px] flex items-center justify-center font-mono text-cyan-300">
                      {idx + 1}
                    </span>
                    <span>{app.name}</span>
                  </td>
                  <td className="py-3 text-cyan-300">{app.category}</td>
                  <td className="py-3 font-mono text-slate-400">{app.size}</td>
                  <td className="py-3 font-mono font-bold text-white">{app.downloads.toLocaleString()}</td>
                  <td className="py-3 text-right font-mono font-bold text-emerald-400">{app.pct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
