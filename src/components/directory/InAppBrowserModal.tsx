import React, { useState } from 'react';
import { X, Lock, RotateCw, ExternalLink, ShieldAlert, ArrowLeft, ArrowRight } from 'lucide-react';
import { WebsiteItem } from '../../types/website';

interface InAppBrowserModalProps {
  site: WebsiteItem | null;
  onClose: () => void;
}

export const InAppBrowserModal: React.FC<InAppBrowserModalProps> = ({
  site,
  onClose
}) => {
  const [key, setKey] = useState(0);

  if (!site) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/90 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Browser Window */}
      <div className="relative w-full max-w-5xl h-[88vh] bg-[#030712] border border-cyan-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-10">
        
        {/* Browser Top Chrome / Titlebar */}
        <div className="bg-[#080F24] border-b border-cyan-500/30 px-4 py-2.5 flex items-center justify-between gap-3">
          {/* Traffic light window controls */}
          <div className="flex items-center gap-2">
            <button 
              onClick={onClose}
              className="w-3 h-3 rounded-full bg-rose-500 hover:opacity-80 transition-opacity"
              title="Close"
            />
            <div className="w-3 h-3 rounded-full bg-amber-500 opacity-60" />
            <div className="w-3 h-3 rounded-full bg-emerald-500 opacity-60" />
          </div>

          {/* Browser Address Bar */}
          <div className="flex-1 max-w-2xl flex items-center px-3 py-1.5 rounded-full bg-[#030712] border border-slate-700/80 text-xs text-slate-300">
            <Lock className="w-3.5 h-3.5 text-emerald-400 mr-2 flex-shrink-0" />
            <span className="text-emerald-400 font-mono mr-1">https://</span>
            <span className="truncate font-mono text-slate-200">{site.url.replace(/^https?:\/\//, '')}</span>
          </div>

          {/* Browser Actions */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setKey(prev => prev + 1)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              title="Reload Frame"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => window.open(site.url, '_blank', 'noopener,noreferrer')}
              className="p-1.5 rounded-lg text-cyan-400 hover:text-cyan-300 hover:bg-slate-800"
              title="Open in External Browser"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Browser Viewport */}
        <div className="flex-1 w-full bg-[#050B18] relative overflow-hidden flex flex-col items-center justify-center">
          {site.allowsEmbed ? (
            <iframe
              key={key}
              src={site.url}
              title={site.name}
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          ) : (
            <div className="max-w-md text-center p-6 bg-[#070e24] rounded-2xl border border-cyan-500/30 shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center mx-auto mb-4 text-cyan-400 shadow-glow-cyan">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{site.name} Requires External Session</h3>
              <p className="text-xs text-slate-300 mb-6 leading-relaxed">
                To guarantee maximum user account security and protect against frame hijacking, {site.name} restricts inline embedded iframes via strict <code className="text-cyan-300 font-mono">X-Frame-Options: SAMEORIGIN</code> policies.
              </p>
              <button
                onClick={() => window.open(site.url, '_blank', 'noopener,noreferrer')}
                className="w-full btn-neon-primary py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
              >
                <span>Launch in Full Secure Browser</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
