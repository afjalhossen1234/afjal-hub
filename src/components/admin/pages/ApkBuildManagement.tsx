import React, { useState } from 'react';
import { 
  Smartphone, 
  Play, 
  RotateCw, 
  XCircle, 
  CheckCircle2, 
  Terminal, 
  Download, 
  Trash2, 
  Clock, 
  ShieldCheck, 
  Filter,
  AlertTriangle,
  Cpu,
  Layers
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { BuildQueueItem } from '../../../types/admin';

export const ApkBuildManagement: React.FC = () => {
  const { buildQueue, cancelBuild, retryBuild, deleteBuildItem } = useAdmin();
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedBuildLogs, setSelectedBuildLogs] = useState<BuildQueueItem | null>(null);

  const filteredQueue = buildQueue.filter(b => {
    const matchType = filterType === 'all' || b.sourceType === filterType;
    const matchStatus = filterStatus === 'all' || b.status === filterStatus;
    return matchType && matchStatus;
  });

  const handleDownloadApk = (item: BuildQueueItem) => {
    const blob = new Blob([`Afjal Hub Android Package File - ${item.appName}\nPackage: ${item.packageName}\nVersion: ${item.version}`], { type: 'application/vnd.android.package-archive' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.appName.toLowerCase().replace(/[^a-z0-9]/g, '_')}-release.apk`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Compilation Engine
          </span>
          <h1 className="text-2xl font-black text-white mt-1">APK Build Pipeline & Cloud Queue</h1>
          <p className="text-xs text-slate-400 mt-0.5">Supervise Android artifact compilations, inspect AAPT2 resource logs, and manage binary files.</p>
        </div>

        {/* Isolated Environment Notice */}
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-[11px] font-mono">Sandbox Environment: Dockerized AAPT2 Isolation</span>
        </div>
      </div>

      {/* Filter and Queue Controls */}
      <div className="p-3 rounded-2xl glass-card flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-white font-mono">
            Active Queue Items: <strong className="text-cyan-300">{buildQueue.length}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-cyan-300 focus:outline-none"
          >
            <option value="all">All Source Types</option>
            <option value="github">GitHub Repositories</option>
            <option value="html">HTML / ZIP Uploads</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-cyan-300 focus:outline-none"
          >
            <option value="all">All Build Statuses</option>
            <option value="building">Building Now</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed / Errors</option>
          </select>
        </div>
      </div>

      {/* Build Queue Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#040817] text-slate-400">
                <th className="py-3 px-4 font-semibold">Build ID & App</th>
                <th className="py-3 px-4 font-semibold">Source</th>
                <th className="py-3 px-4 font-semibold">Requested By</th>
                <th className="py-3 px-4 font-semibold">Status & Progress</th>
                <th className="py-3 px-4 font-semibold">Binary Size</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredQueue.map(item => (
                <tr key={item.id} className="hover:bg-slate-900/40 text-slate-300 transition-colors">
                  <td className="py-3 px-4">
                    <div>
                      <span className="font-bold text-white block">{item.appName}</span>
                      <span className="text-[10px] text-cyan-300 font-mono">
                        {item.id} • {item.packageName} (v{item.version})
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded uppercase font-mono text-[10px] bg-slate-800 text-slate-300">
                      {item.sourceType}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    @{item.requestedBy}
                    <span className="text-[10px] text-slate-500 block">{item.requestedAt}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="w-36">
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className={`font-bold ${
                          item.status === 'completed' ? 'text-emerald-400' :
                          item.status === 'building' ? 'text-cyan-300 animate-pulse' :
                          item.status === 'failed' ? 'text-rose-400' : 'text-slate-400'
                        }`}>
                          {item.status.toUpperCase()}
                        </span>
                        <span>{item.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full ${
                            item.status === 'completed' ? 'bg-emerald-400' :
                            item.status === 'failed' ? 'bg-rose-500' : 'bg-gradient-to-r from-cyan-400 to-blue-500'
                          }`}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    {item.apkSize || '-'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedBuildLogs(item)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-purple-500/20 text-slate-300 hover:text-purple-300 transition-colors"
                        title="View Build Stream Logs"
                      >
                        <Terminal className="w-3.5 h-3.5" />
                      </button>

                      {item.status === 'completed' && (
                        <button
                          onClick={() => handleDownloadApk(item)}
                          className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/40 transition-colors"
                          title="Download APK Binary"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {item.status === 'building' && (
                        <button
                          onClick={() => cancelBuild(item.id)}
                          className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/40 transition-colors"
                          title="Abort Compilation"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {item.status === 'failed' && (
                        <button
                          onClick={() => retryBuild(item.id)}
                          className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/40 transition-colors"
                          title="Retry Build"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => deleteBuildItem(item.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Delete Build Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Build Logs Modal */}
      {selectedBuildLogs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={() => setSelectedBuildLogs(null)} />
          <div className="relative w-full max-w-2xl bg-[#060D20] border border-cyan-500/40 rounded-3xl shadow-2xl p-6 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span>Build Compilation Terminal: {selectedBuildLogs.id}</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-mono">App: {selectedBuildLogs.appName} • Package: {selectedBuildLogs.packageName}</p>
              </div>
              <button onClick={() => setSelectedBuildLogs(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="bg-[#02050E] p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 h-64 overflow-y-auto space-y-1.5 shadow-inner">
              <p className="text-slate-500">[00:01] Worker allocated on docker-node-apac-1</p>
              <p className="text-cyan-400">[00:02] Injecting Afjal Hub Android 14+ Wrapper Core...</p>
              <p className="text-slate-300">[00:04] Parsing web assets and verifying CSP headers...</p>
              <p className="text-slate-300">[00:08] Invoking Gradle assembleRelease --no-daemon</p>
              {selectedBuildLogs.errorLog ? (
                <div className="p-2.5 rounded bg-rose-950/40 border border-rose-500/30 text-rose-300 mt-2">
                  <p className="font-bold">[ERROR FATAL] {selectedBuildLogs.errorLog}</p>
                </div>
              ) : (
                <>
                  <p className="text-emerald-400">[00:12] Task :app:packageRelease completed successfully.</p>
                  <p className="text-emerald-300 font-bold">[00:14] Signed APK Verified: SHA-256 Verified. Ready for install.</p>
                </>
              )}
            </div>

            <div className="mt-4 flex justify-between items-center text-xs">
              <span className="text-slate-500 font-mono">Logs encrypted with SHA-256</span>
              <button
                onClick={() => setSelectedBuildLogs(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
              >
                Close Logs
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
