import React, { useState } from 'react';
import { 
  Github, 
  GitBranch, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  ExternalLink, 
  Terminal, 
  ShieldCheck, 
  FolderGit2,
  Cpu,
  KeyRound
} from 'lucide-react';
import { DEMO_GITHUB_REPOS } from '../../../data/devtoolsData';
import { useAdmin } from '../../../context/AdminContext';

export const GitHubManagement: React.FC = () => {
  const { buildQueue } = useAdmin();
  const [selectedRepo, setSelectedRepo] = useState(DEMO_GITHUB_REPOS[0]);
  const [activeLogTab, setActiveLogTab] = useState<'history' | 'webhook'>('history');

  const repoBuilds = buildQueue.filter(b => b.sourceType === 'github');

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            VCS Integration Core
          </span>
          <h1 className="text-2xl font-black text-white mt-1">GitHub Repositories & Build Health</h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage connected source control accounts, webhook triggers and repository compilation health.</p>
        </div>

        {/* Backend Token Vault Notice */}
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-emerald-400" />
          <span className="text-[11px] font-mono">OAuth Token Vault: AES Encrypted Backend</span>
        </div>
      </div>

      {/* GitHub Integration Status Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl glass-card flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400">
            <Github className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono">Connected Account</span>
            <p className="text-sm font-bold text-white">@afjal-dev (Verified)</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-card flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono">Webhook Health</span>
            <p className="text-sm font-bold text-emerald-400">100% Deliverability</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-card flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-purple-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono">Build Workers</span>
            <p className="text-sm font-bold text-white">3 Dedicated Nodes Active</p>
          </div>
        </div>
      </div>

      {/* Repositories Table & Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Repositories List */}
        <div className="lg:col-span-6 space-y-3">
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <FolderGit2 className="w-4 h-4 text-cyan-400" />
              <span>Tracked Repositories</span>
            </h3>

            <div className="space-y-2.5">
              {DEMO_GITHUB_REPOS.map(repo => {
                const isSelected = selectedRepo.id === repo.id;
                return (
                  <div
                    key={repo.id}
                    onClick={() => setSelectedRepo(repo)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-blue-600/20 border-cyan-400 shadow-glow-cyan'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Github className="w-3.5 h-3.5 text-cyan-400" />
                        {repo.fullName}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                        HEALTHY
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-1">{repo.description}</p>

                    <div className="mt-2.5 flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <GitBranch className="w-3 h-3 text-cyan-400" />
                        <span>branch: {repo.defaultBranch}</span>
                      </span>
                      <span>•</span>
                      <span>lang: {repo.language}</span>
                      <span>•</span>
                      <span>Updated {repo.updatedAt}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Repository Diagnostics & Build History */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-purple-400" />
                  <span>Build History & Logs: {selectedRepo.name}</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-mono">Default Branch: {selectedRepo.defaultBranch}</p>
              </div>

              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
                Auto-Hook: ON
              </span>
            </div>

            {/* Simulated Build History for this repo */}
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Build #9082 (APK Generation)</span>
                  <span className="text-[10px] px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                    SUCCESSFUL
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">Triggered by push to branch main • Commit 4f8a12e</p>
                <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500 font-mono">
                  <span>Binary: 9.1 MB</span>
                  <span className="text-cyan-400">Completed in 14.2s</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Build #8741 (Staging Verification)</span>
                  <span className="text-[10px] px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                    SUCCESSFUL
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">Triggered manually via Admin Panel</p>
                <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500 font-mono">
                  <span>Binary: 8.4 MB</span>
                  <span className="text-cyan-400">Completed in 12.8s</span>
                </div>
              </div>
            </div>

            {/* Diagnostic Terminal Output */}
            <div className="mt-4 pt-3 border-t border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase font-mono block mb-2">Live Webhook Diagnostic Stream</span>
              <div className="bg-[#02050E] p-3 rounded-xl font-mono text-[11px] text-cyan-300/80 space-y-1 border border-slate-800">
                <p>[2026-11-17 04:10:02] PING github.com/api/v3/webhooks - 200 OK</p>
                <p>[2026-11-17 04:10:03] SSL verification: Verified (DigiCert TLS RSA SHA256)</p>
                <p>[2026-11-17 04:10:04] Ready to accept push events for APK synthesis pipeline</p>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
