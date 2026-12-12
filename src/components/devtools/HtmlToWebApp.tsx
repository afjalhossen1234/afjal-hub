import React, { useState, useRef, useCallback } from 'react';
import {
  Globe,
  Upload,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FileCode,
  Layers,
  Zap,
  X,
  Eye,
  FolderOpen,
  Rocket,
  Code2,
  Info,
} from 'lucide-react';
import JSZip from 'jszip';

// ─── Types ───────────────────────────────────────────────────────────────────
interface UploadedFile {
  name: string;
  content: string;
  size: number;
  type: string;
}

type DeployStep = 'idle' | 'building' | 'ready' | 'error';

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-site';
}

// ─── Component ────────────────────────────────────────────────────────────────
export const HtmlToWebApp: React.FC = () => {
  const [siteName, setSiteName] = useState('');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [previewHtml, setPreviewHtml] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [deployStep, setDeployStep] = useState<DeployStep>('idle');
  const [isDragging, setIsDragging] = useState(false);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [previewKey, setPreviewKey] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);

  // ── Load individual HTML/CSS/JS files ────────────────────────────────────
  const handleFileSelect = async (selected: FileList | null) => {
    if (!selected) return;
    const loaded: UploadedFile[] = [];
    for (const file of Array.from(selected)) {
      if (
        file.name.endsWith('.html') ||
        file.name.endsWith('.htm') ||
        file.name.endsWith('.css') ||
        file.name.endsWith('.js') ||
        file.name.endsWith('.json')
      ) {
        const content = await readFileAsText(file);
        loaded.push({ name: file.name, content, size: file.size, type: file.type || 'text/plain' });
      }
    }
    if (loaded.length === 0) return;
    setFiles((prev) => {
      const existing = new Map(prev.map((f) => [f.name, f]));
      loaded.forEach((f) => existing.set(f.name, f));
      return Array.from(existing.values());
    });
    // Set preview to first HTML file
    const html = loaded.find((f) => f.name.endsWith('.html') || f.name.endsWith('.htm'));
    if (html) {
      setPreviewHtml(html.content);
      setPreviewKey((k) => k + 1);
      if (!siteName) setSiteName(html.name.replace(/\.(html?)/i, ''));
    }
    setDeployStep('idle');
    setZipBlob(null);
  };

  // ── Load ZIP archive ──────────────────────────────────────────────────────
  const handleZipSelect = async (selected: FileList | null) => {
    if (!selected || !selected[0]) return;
    try {
      const zip = await JSZip.loadAsync(selected[0]);
      const loaded: UploadedFile[] = [];
      for (const [name, zipEntry] of Object.entries(zip.files)) {
        if (zipEntry.dir) continue;
        const baseName = name.split('/').pop() || name;
        if (
          baseName.endsWith('.html') || baseName.endsWith('.htm') ||
          baseName.endsWith('.css') || baseName.endsWith('.js') ||
          baseName.endsWith('.json')
        ) {
          const content = await zipEntry.async('text');
          loaded.push({ name: baseName, content, size: content.length, type: 'text/plain' });
        }
      }
      setFiles(loaded);
      const html = loaded.find((f) => f.name === 'index.html' || f.name.endsWith('.html'));
      if (html) {
        setPreviewHtml(html.content);
        setPreviewKey((k) => k + 1);
        if (!siteName) setSiteName(selected[0].name.replace('.zip', ''));
      }
      setDeployStep('idle');
      setZipBlob(null);
    } catch {
      alert('Could not read ZIP file. Please upload a valid ZIP archive.');
    }
  };

  // ── Drag & Drop ───────────────────────────────────────────────────────────
  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const { files: dropped } = e.dataTransfer;
    if (!dropped || dropped.length === 0) return;
    if (dropped[0].name.endsWith('.zip')) {
      await handleZipSelect(dropped);
    } else {
      await handleFileSelect(dropped);
    }
  }, [siteName]);

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
    if (previewHtml && files.find((f) => f.name === name)?.content === previewHtml) {
      setPreviewHtml('');
      setShowPreview(false);
    }
  };

  // ── Build ZIP for Deploy ──────────────────────────────────────────────────
  const buildZip = async (): Promise<Blob> => {
    const zip = new JSZip();
    // Add all uploaded files
    files.forEach((f) => zip.file(f.name, f.content));
    // If no index.html exists, rename first html file to index.html
    const hasIndex = files.some((f) => f.name === 'index.html');
    if (!hasIndex) {
      const first = files.find((f) => f.name.endsWith('.html') || f.name.endsWith('.htm'));
      if (first) zip.file('index.html', first.content);
    }
    return await zip.generateAsync({ type: 'blob' });
  };

  // ── Deploy to Netlify Drop ────────────────────────────────────────────────
  const handleDeploy = async () => {
    if (files.length === 0) {
      alert('Please upload at least one HTML file first.');
      return;
    }
    setDeployStep('building');
    try {
      const blob = await buildZip();
      setZipBlob(blob);
      setDeployStep('ready');
    } catch {
      setDeployStep('error');
    }
  };

  const handleNetlifyDrop = () => {
    // Open Netlify Drop — user drags their ZIP
    window.open('https://app.netlify.com/drop', '_blank', 'noopener');
  };

  const handleDownloadZip = () => {
    if (!zipBlob) return;
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugify(siteName || 'my-site')}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVercelDeploy = () => {
    window.open('https://vercel.com/new', '_blank', 'noopener');
  };

  const handleGithubPages = () => {
    window.open('https://pages.github.com/', '_blank', 'noopener');
  };

  const hasHtml = files.some((f) => f.name.endsWith('.html') || f.name.endsWith('.htm'));

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* ── Banner ── */}
      <div className="p-4 rounded-2xl glass-panel border border-cyan-500/30 flex items-center gap-3 flex-wrap">
        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 shadow-glow-cyan flex-shrink-0">
          <Globe className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            HTML to Website
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Real Hosting
            </span>
          </h3>
          <p className="text-xs text-slate-400">
            Upload your HTML files → Preview → Deploy publicly for free on Netlify, Vercel, or GitHub Pages.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ── Left Column: Upload + Config ── */}
        <div className="lg:col-span-5 space-y-4">

          {/* Website Name */}
          <div className="p-4 rounded-2xl glass-card space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              Website Name
            </h4>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              placeholder="e.g. My Portfolio Site"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
            {siteName && (
              <p className="text-xs text-slate-400">
                Slug: <code className="text-cyan-400 font-mono">{slugify(siteName)}</code>
              </p>
            )}
          </div>

          {/* Upload Zone */}
          <div className="p-4 rounded-2xl glass-card space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-cyan-400" />
              Upload HTML Files
            </h4>

            {/* Drag & Drop Area */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center gap-3 transition-all cursor-pointer
                ${isDragging ? 'border-cyan-400 bg-cyan-500/10' : 'border-slate-700 hover:border-cyan-400/60 bg-slate-950/40'}`}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center">
                <FolderOpen className={`w-6 h-6 ${isDragging ? 'text-cyan-400' : 'text-slate-400'}`} />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-slate-200">
                  {isDragging ? 'Drop files here' : 'Click or drag & drop'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  .html, .css, .js files — or a ZIP archive
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".html,.htm,.css,.js,.json"
              multiple
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />

            {/* OR divider */}
            <div className="flex items-center gap-2">
              <div className="flex-1 h-px bg-slate-800" />
              <span className="text-xs text-slate-500">or upload ZIP</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>

            <button
              onClick={() => zipInputRef.current?.click()}
              className="w-full py-2.5 rounded-xl border border-slate-700 hover:border-cyan-400 text-xs font-semibold text-slate-300 hover:text-cyan-300 flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Upload ZIP Archive
            </button>
            <input
              ref={zipInputRef}
              type="file"
              accept=".zip"
              onChange={(e) => handleZipSelect(e.target.files)}
              className="hidden"
            />
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="p-4 rounded-2xl glass-card space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                Uploaded Files ({files.length})
              </h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {files.map((f) => (
                  <div
                    key={f.name}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-slate-800 group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Code2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      <span className="text-xs font-mono text-slate-200 truncate">{f.name}</span>
                      <span className="text-[10px] text-slate-500 flex-shrink-0">{formatSize(f.size)}</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {(f.name.endsWith('.html') || f.name.endsWith('.htm')) && (
                        <button
                          onClick={() => { setPreviewHtml(f.content); setPreviewKey((k) => k + 1); setShowPreview(true); }}
                          className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-cyan-300"
                          title="Preview"
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={() => removeFile(f.name)}
                        className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-red-400"
                        title="Remove"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deploy Button */}
          <button
            onClick={handleDeploy}
            disabled={!hasHtml || deployStep === 'building'}
            className={`w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 shadow-glow-cyan transition-all
              ${hasHtml && deployStep !== 'building'
                ? 'btn-neon-primary'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
          >
            {deployStep === 'building' ? (
              <><RefreshCw className="w-4 h-4 animate-spin" /> Building ZIP...</>
            ) : (
              <><Rocket className="w-4 h-4" /> Prepare Website for Deploy</>
            )}
          </button>
        </div>

        {/* ── Right Column: Preview + Deploy Options ── */}
        <div className="lg:col-span-7 space-y-4">

          {/* Live Preview */}
          <div className="p-4 rounded-2xl glass-card">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyan-400" />
                Live Preview
              </h4>
              {previewHtml && (
                <button
                  onClick={() => { setShowPreview(!showPreview); setPreviewKey((k) => k + 1); }}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  {showPreview ? 'Hide' : 'Show'} Preview
                </button>
              )}
            </div>

            {!previewHtml ? (
              <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-xl text-slate-500 gap-2">
                <Globe className="w-8 h-8 opacity-30" />
                <p className="text-xs">Upload an HTML file to see preview</p>
              </div>
            ) : showPreview ? (
              <div className="border border-cyan-500/30 rounded-xl overflow-hidden h-72">
                <iframe
                  key={previewKey}
                  srcDoc={previewHtml}
                  title="Website Preview"
                  className="w-full h-full border-0 bg-white"
                  sandbox="allow-scripts"
                />
              </div>
            ) : (
              <div
                className="h-24 flex items-center justify-center rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-cyan-400/40 transition-colors"
                onClick={() => setShowPreview(true)}
              >
                <div className="flex items-center gap-2 text-slate-400">
                  <Eye className="w-4 h-4" />
                  <span className="text-xs font-semibold">Click to show preview</span>
                </div>
              </div>
            )}
          </div>

          {/* Deploy Options — shown after ZIP is ready */}
          {deployStep === 'ready' && zipBlob && (
            <div className="p-4 rounded-2xl glass-card space-y-4 border border-emerald-500/30">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Website Ready to Deploy!</h4>
              </div>
              <p className="text-xs text-slate-400">
                Your site ZIP has been built. Choose a free hosting provider to deploy publicly:
              </p>

              {/* Step 1: Download ZIP */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 text-xs font-black flex items-center justify-center">1</span>
                  <span className="text-xs font-semibold text-white">Download your site ZIP</span>
                </div>
                <button
                  onClick={handleDownloadZip}
                  className="w-full py-2.5 rounded-xl btn-neon-primary text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
                >
                  <Download className="w-4 h-4" />
                  Download {slugify(siteName || 'my-site')}.zip
                </button>
              </div>

              {/* Step 2: Choose host */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-500 text-white text-xs font-black flex items-center justify-center">2</span>
                  <span className="text-xs font-semibold text-white">Deploy to a free host</span>
                </div>

                {/* Netlify Drop */}
                <button
                  onClick={handleNetlifyDrop}
                  className="w-full py-3 rounded-xl bg-[#00ad9f]/20 border border-[#00ad9f]/40 hover:bg-[#00ad9f]/30 text-white font-semibold text-sm flex items-center justify-between px-4 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#00ad9f] flex items-center justify-center text-white font-black text-xs">N</div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white">Netlify Drop</p>
                      <p className="text-xs text-slate-400">Drag & drop ZIP → Live in seconds</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white" />
                </button>

                {/* Vercel */}
                <button
                  onClick={handleVercelDeploy}
                  className="w-full py-3 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-500 text-white font-semibold text-sm flex items-center justify-between px-4 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-black font-black text-xs">▲</div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white">Vercel</p>
                      <p className="text-xs text-slate-400">GitHub connect → Auto deploy</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white" />
                </button>

                {/* GitHub Pages */}
                <button
                  onClick={handleGithubPages}
                  className="w-full py-3 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-500 text-white font-semibold text-sm flex items-center justify-between px-4 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-white font-black text-xs">GH</div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white">GitHub Pages</p>
                      <p className="text-xs text-slate-400">Free hosting on github.io</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white" />
                </button>
              </div>

              {/* Info */}
              <div className="flex items-start gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong className="text-blue-300">Recommended:</strong> Use <strong>Netlify Drop</strong> — open the link, drag your downloaded ZIP into the browser. Your site will be live at <code className="text-cyan-400">xxx.netlify.app</code> instantly. No account needed!
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {deployStep === 'error' && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-300">Build Failed</p>
                <p className="text-xs text-slate-400">Could not build ZIP. Check your files and try again.</p>
              </div>
            </div>
          )}

          {/* How it works — only before deploy */}
          {deployStep === 'idle' && (
            <div className="p-4 rounded-2xl glass-card space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                How it works
              </h4>
              <div className="space-y-2.5">
                {[
                  { step: '1', text: 'Upload your HTML, CSS, JS files or a ZIP archive', color: 'bg-cyan-500' },
                  { step: '2', text: 'Give your website a name and preview it live', color: 'bg-purple-500' },
                  { step: '3', text: 'Click "Prepare Website for Deploy" to build your ZIP', color: 'bg-blue-500' },
                  { step: '4', text: 'Download ZIP and drag it to Netlify Drop — your site is live!', color: 'bg-emerald-500' },
                ].map(({ step, text, color }) => (
                  <div key={step} className="flex items-start gap-3">
                    <span className={`w-5 h-5 rounded-full ${color} text-white text-xs font-black flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      {step}
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
