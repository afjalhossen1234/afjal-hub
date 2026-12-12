import React, { useState } from 'react';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Filter, 
  Search, 
  Clock, 
  Eye, 
  FileText, 
  X,
  Smartphone,
  Globe,
  User,
  Cpu
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { PlatformReport } from '../../../types/admin';

export const ReportsMonitoring: React.FC = () => {
  const { reports, updateReportStatus, auditLogs } = useAdmin();
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedReport, setSelectedReport] = useState<PlatformReport | null>(null);

  const filteredReports = reports.filter(r => {
    const matchType = filterType === 'all' || r.type === filterType;
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    return matchType && matchStatus;
  });

  const getReportIcon = (type: PlatformReport['type']) => {
    switch (type) {
      case 'app': return <Smartphone className="w-4 h-4 text-pink-400" />;
      case 'website': return <Globe className="w-4 h-4 text-cyan-400" />;
      case 'user': return <User className="w-4 h-4 text-amber-400" />;
      default: return <Cpu className="w-4 h-4 text-rose-400" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Trust & Security Governance
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Platform Reports & Incident Monitoring</h1>
          <p className="text-xs text-slate-400 mt-0.5">Audit user submissions, investigate app bugs, monitor build errors and triage system anomalies.</p>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 font-mono">
          Pending Triages: <strong className="text-rose-400">{reports.filter(r => r.status === 'pending').length}</strong>
        </div>
      </div>

      {/* Filter and Queue Controls */}
      <div className="p-3 rounded-2xl glass-card flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-white font-mono">
            Total Flagged Records: <strong className="text-cyan-300">{reports.length}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-cyan-300 focus:outline-none"
          >
            <option value="all">All Incident Types</option>
            <option value="app">App Reports</option>
            <option value="website">Website Issues</option>
            <option value="user">User Violations</option>
            <option value="build_error">Build Pipeline Errors</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-cyan-300 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#040817] text-slate-400">
                <th className="py-3 px-4 font-semibold">Incident Type</th>
                <th className="py-3 px-4 font-semibold">Subject / Target</th>
                <th className="py-3 px-4 font-semibold">Reported By</th>
                <th className="py-3 px-4 font-semibold">Severity</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Timestamp</th>
                <th className="py-3 px-4 font-semibold text-right">Triage Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredReports.map(rep => (
                <tr key={rep.id} className="hover:bg-slate-900/40 text-slate-300 transition-colors">
                  <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                    <span className="p-1 rounded bg-slate-900 border border-slate-800">
                      {getReportIcon(rep.type)}
                    </span>
                    <span className="capitalize">{rep.type.replace('_', ' ')}</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-cyan-300 truncate max-w-[200px]">
                    {rep.targetTitle}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    {rep.reportedBy}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase ${
                      rep.severity === 'critical' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                      rep.severity === 'high' ? 'bg-amber-500/20 text-amber-300' :
                      rep.severity === 'medium' ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {rep.severity}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={rep.status}
                      onChange={(e) => updateReportStatus(rep.id, e.target.value as any)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold border focus:outline-none cursor-pointer ${
                        rep.status === 'resolved' ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40' :
                        rep.status === 'investigating' ? 'bg-cyan-950/40 text-cyan-300 border-cyan-500/40' :
                        rep.status === 'dismissed' ? 'bg-slate-900 text-slate-500 border-slate-800' :
                        'bg-amber-950/40 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      <option value="pending">Pending</option>
                      <option value="investigating">Investigating</option>
                      <option value="resolved">Resolved</option>
                      <option value="dismissed">Dismissed</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                    {rep.createdAt}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setSelectedReport(rep)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 text-[11px] font-semibold"
                    >
                      Inspect Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Report Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={() => setSelectedReport(null)} />
          <div className="relative w-full max-w-md bg-[#060D20] border border-cyan-500/40 rounded-3xl shadow-2xl p-6 z-10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-cyan-400 uppercase font-mono">Incident Investigation</span>
              <button onClick={() => setSelectedReport(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase font-mono">Target Subject:</span>
              <h3 className="text-base font-bold text-white">{selectedReport.targetTitle}</h3>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1 text-xs">
              <p className="text-slate-400 font-semibold">Incident Details & User Complaint:</p>
              <p className="text-slate-200 leading-relaxed font-mono text-[11px]">{selectedReport.reason}</p>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Filed by: {selectedReport.reportedBy}</span>
              <span className="text-cyan-400 font-mono font-bold uppercase">{selectedReport.severity} Severity</span>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => { updateReportStatus(selectedReport.id, 'resolved'); setSelectedReport(null); }}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Mark Resolved
              </button>
              <button
                onClick={() => { updateReportStatus(selectedReport.id, 'dismissed'); setSelectedReport(null); }}
                className="px-4 py-2 rounded-xl text-xs bg-slate-800 text-slate-300 hover:text-white"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
