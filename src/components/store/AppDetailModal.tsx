import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Star, 
  ShieldCheck, 
  History, 
  Flag, 
  CheckCircle2, 
  Sparkles,
  Smartphone
} from 'lucide-react';
import { StoreApp } from '../../types/store';
import { useLanguage } from '../../context/LanguageContext';

interface AppDetailModalProps {
  app: StoreApp | null;
  onClose: () => void;
  onDownload: (app: StoreApp) => void;
}

export const AppDetailModal: React.FC<AppDetailModalProps> = ({
  app,
  onClose,
  onDownload
}) => {
  const { language } = useLanguage();
  const [activeScreenshot, setActiveScreenshot] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  if (!app) return null;

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReason.trim()) {
      setReportSent(true);
      setTimeout(() => {
        setShowReport(false);
        setReportSent(false);
        setReportReason('');
      }, 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-3xl bg-[#060D20] border border-cyan-500/30 rounded-3xl shadow-2xl p-6 sm:p-8 z-10 max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Header: Icon, Name, Dev, Download Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <img
              src={app.icon}
              alt={app.name}
              className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border border-cyan-500/40 shadow-glow-cyan"
            />
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">{app.name}</h2>
              <p className="text-xs text-cyan-400 font-semibold">{app.developer}</p>
              
              <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span className="font-bold text-white">{app.rating}</span>
                </div>
                <span>•</span>
                <span>{app.downloads} downloads</span>
                <span>•</span>
                <span className="font-mono text-cyan-300">v{app.version}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onDownload(app)}
            className="w-full sm:w-auto btn-neon-primary px-6 py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
          >
            <Download className="w-4 h-4" />
            <span>Install APK ({app.size})</span>
          </button>
        </div>

        {/* Screenshots Carousel */}
        {app.screenshots.length > 0 && (
          <div className="my-6">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">App Screenshots</h4>
            <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-none">
              {app.screenshots.map((shot, idx) => (
                <img
                  key={idx}
                  src={shot}
                  alt={`Screenshot ${idx + 1}`}
                  onClick={() => setActiveScreenshot(idx)}
                  className={`h-48 rounded-xl object-cover cursor-pointer border transition-all ${
                    activeScreenshot === idx ? 'border-cyan-400 shadow-glow-cyan scale-[1.02]' : 'border-slate-800 opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Description */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">About This App</h4>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {language === 'bn' && app.summaryBn ? app.summaryBn : app.description}
          </p>
        </div>

        {/* Key Features */}
        <div className="mt-5">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Key Highlights</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {app.features.map(f => (
              <div key={f} className="flex items-center gap-2 text-xs text-slate-300 p-2 rounded-xl bg-slate-900/60 border border-slate-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Version History & Changelog */}
        <div className="mt-6 pt-5 border-t border-slate-800">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
            <History className="w-4 h-4 text-cyan-400" />
            <span>Version History & What's New</span>
          </h4>
          <div className="space-y-3">
            {app.changelog.map(log => (
              <div key={log.version} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-white">Version {log.version}</span>
                  <span className="text-slate-500">{log.date}</span>
                </div>
                <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-0.5">
                  {log.notes.map((note, nIdx) => (
                    <li key={nIdx}>{note}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Report App Trigger */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified Secure Package • Virus-Free</span>
          </div>

          <button
            onClick={() => setShowReport(!showReport)}
            className="text-rose-400 hover:text-rose-300 flex items-center gap-1 text-[11px]"
          >
            <Flag className="w-3 h-3" />
            <span>Report Issue</span>
          </button>
        </div>

        {/* Report Modal Accordion */}
        {showReport && (
          <form onSubmit={handleReportSubmit} className="mt-4 p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-3">
            <p className="text-xs font-bold text-rose-300">Submit a Report for {app.name}</p>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Describe the issue, bug, or policy violation..."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-rose-400"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReport(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                {reportSent ? 'Report Dispatched!' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
