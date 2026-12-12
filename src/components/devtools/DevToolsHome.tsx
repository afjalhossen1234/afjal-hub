import React, { useState } from 'react';
import { 
  Code2, 
  Github, 
  Smartphone, 
  Globe, 
  Layout, 
  ArrowRight, 
  Sparkles,
  ChevronRight,
  ShieldAlert,
  FileText,
  Image as ImageIcon,
  Volume2,
  Shield
} from 'lucide-react';
import { DEV_TOOLS_LIST } from '../../data/devtoolsData';
import { useAdmin } from '../../context/AdminContext';
import { RepoToApk } from './RepoToApk';
import { HtmlToApk } from './HtmlToApk';
import { HtmlToWebApp } from './HtmlToWebApp';
import { HtmlToWebsite } from './HtmlToWebsite';
import { CodeEditor } from './CodeEditor';
import { PdfStudio } from './PdfStudio';
import { ImageStudio } from './ImageStudio';
import { VoiceStudio } from './VoiceStudio';
import { WebsiteAnalyzerApp } from '../analyzer/WebsiteAnalyzerApp';

interface DevToolsHomeProps {
  initialTool?: string;
}

export const DevToolsHome: React.FC<DevToolsHomeProps> = ({ initialTool = 'all' }) => {
  const { devTools } = useAdmin();
  const [activeTab, setActiveTab] = useState(initialTool);

  const activeToolsList = devTools && devTools.length > 0 ? devTools : DEV_TOOLS_LIST;

  const getToolIcon = (iconName: string) => {
    switch (iconName) {
      case 'Github': return <Github className="w-5 h-5" />;
      case 'Smartphone': return <Smartphone className="w-5 h-5" />;
      case 'Globe': return <Globe className="w-5 h-5" />;
      case 'Layout': return <Layout className="w-5 h-5" />;
      case 'FileText': return <FileText className="w-5 h-5" />;
      case 'Image': return <ImageIcon className="w-5 h-5" />;
      case 'Volume2': return <Volume2 className="w-5 h-5" />;
      case 'Shield': return <Shield className="w-5 h-5" />;
      default: return <Code2 className="w-5 h-5" />;
    }
  };

  return (
    <div className="w-full py-6 space-y-6">
      
      {/* Top Navigation Tabs for Developer Tools */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-800">
        <button
          onClick={() => setActiveTab('website-analyzer')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'website-analyzer'
              ? 'bg-[#FFC928] text-[#171717] font-extrabold shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-[#F4B400]" />
          <span>Website Analyzer & API Inspector</span>
        </button>

        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'all'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          Developer Suite Overview
        </button>

        <button
          onClick={() => setActiveTab('github-to-apk')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'github-to-apk'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Github className="w-3.5 h-3.5" />
          <span>GitHub Store (APKs)</span>
        </button>

        <button
          onClick={() => setActiveTab('html-to-apk')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'html-to-apk'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>HTML to APK</span>
        </button>

        <button
          onClick={() => setActiveTab('html-to-webapp')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'html-to-webapp'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>HTML to Web App (PWA)</span>
        </button>

        <button
          onClick={() => setActiveTab('html-to-website')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'html-to-website'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layout className="w-3.5 h-3.5" />
          <span>HTML to Website</span>
        </button>

        <button
          onClick={() => setActiveTab('code-editor')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'code-editor'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Live Code Sandbox</span>
        </button>

        <button
          onClick={() => setActiveTab('pdf-studio')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'pdf-studio'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>PDF Studio & Viewer</span>
        </button>

        <button
          onClick={() => setActiveTab('image-studio')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'image-studio'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Picture Tools (Resize & BG)</span>
        </button>

        <button
          onClick={() => setActiveTab('voice-studio')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            activeTab === 'voice-studio'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Voice AI & Clone</span>
        </button>
      </div>

      {/* Render Selected View */}
      {activeTab === 'all' && (
        <div className="space-y-8">
          {/* Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-cyan-500/30 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="max-w-2xl">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                Developer Acceleration Suite
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-3">
                Build, Package & Ship Applications in Minutes
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                Empower your development workflow with cloud APK packaging, PWA offline manifest synthesis, responsive device viewport testing, and instant code sandboxing.
              </p>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeToolsList.map(tool => (
              <div
                key={tool.id}
                onClick={() => setActiveTab(tool.id)}
                className="glass-card rounded-2xl p-5 cursor-pointer flex flex-col justify-between group hover:border-cyan-400/50 hover:shadow-glow-cyan transition-all"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 p-2.5 flex items-center justify-center text-cyan-400 group-hover:border-cyan-400 transition-colors shadow-inner">
                      {getToolIcon(tool.iconName)}
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      {tool.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">{tool.tagline}</p>

                  <div className="mt-4 space-y-1.5 border-t border-slate-800/80 pt-3">
                    {tool.features.slice(0, 3).map(f => (
                      <div key={f} className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-cyan-400" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-cyan-400 font-semibold group-hover:translate-x-1 transition-transform">
                  <span>Launch Studio</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'github-to-apk' && <RepoToApk />}
      {activeTab === 'html-to-apk' && <HtmlToApk />}
      {activeTab === 'html-to-webapp' && <HtmlToWebApp />}
      {activeTab === 'html-to-website' && <HtmlToWebsite />}
      {activeTab === 'code-editor' && <CodeEditor />}
      {activeTab === 'pdf-studio' && <PdfStudio />}
      {activeTab === 'image-studio' && <ImageStudio />}
      {activeTab === 'voice-studio' && <VoiceStudio />}
      {activeTab === 'website-analyzer' && <WebsiteAnalyzerApp />}

    </div>
  );
};
