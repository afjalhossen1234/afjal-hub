import React, { useState, useRef, useMemo } from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  Download,
  Upload,
  RefreshCw,
  ExternalLink,
  UploadCloud,
  FileCode,
  Plus,
  X,
  Trash2,
  FolderOpen,
} from 'lucide-react';
import JSZip from 'jszip';

interface ProjectFile {
  name: string;
  content: string;
  size: number;
}

const SUPPORTED_EXTS = ['.html', '.htm', '.css', '.js', '.json', '.svg', '.txt'];

function isSupportedFile(filename: string): boolean {
  const lower = filename.toLowerCase();
  return SUPPORTED_EXTS.some((ext) => lower.endsWith(ext));
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve((e.target?.result as string) ?? '');
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

function bundlePreviewHtml(files: ProjectFile[], activeFileName: string | null): string {
  if (files.length === 0) return '';

  const activeFile = files.find((f) => f.name === activeFileName);
  const htmlFile =
    activeFile && /\.(html?)$/i.test(activeFile.name)
      ? activeFile
      : files.find((f) => f.name.toLowerCase() === 'index.html') ||
        files.find((f) => /\.(html?)$/i.test(f.name));

  if (!htmlFile) return '';

  let html = htmlFile.content;

  // Inline local CSS files referenced via <link rel="stylesheet" href="...">
  html = html.replace(
    /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi,
    (match, href) => {
      const targetName = href.split('/').pop()?.split('?')[0];
      const matchedCss = files.find(
        (f) => f.name === href || (targetName && f.name === targetName)
      );
      return matchedCss ? `<style>\n${matchedCss.content}\n</style>` : match;
    }
  );

  // Inline local JS files referenced via <script src="..."></script>
  html = html.replace(
    /<script\b[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi,
    (match, src) => {
      const targetName = src.split('/').pop()?.split('?')[0];
      const matchedJs = files.find(
        (f) => f.name === src || (targetName && f.name === targetName)
      );
      return matchedJs ? `<script>\n${matchedJs.content}\n</script>` : match;
    }
  );

  return html;
}

export const HtmlToWebsite: React.FC = () => {
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [activeFileName, setActiveFileName] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [key, setKey] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeFile = useMemo(
    () => files.find((f) => f.name === activeFileName) || null,
    [files, activeFileName]
  );

  const previewHtml = useMemo(
    () => bundlePreviewHtml(files, activeFileName),
    [files, activeFileName]
  );

  // ── Upload Individual Files or ZIP ─────────────────────────────────────────
  const handleFilesAdded = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const added: ProjectFile[] = [];

    for (const file of Array.from(fileList)) {
      if (file.name.toLowerCase().endsWith('.zip')) {
        try {
          const zip = await JSZip.loadAsync(file);
          for (const [entryPath, entry] of Object.entries(zip.files)) {
            if (entry.dir) continue;
            const baseName = entryPath.split('/').pop() || entryPath;
            if (!isSupportedFile(baseName)) continue;
            const content = await entry.async('text');
            added.push({
              name: baseName,
              content,
              size: new Blob([content]).size,
            });
          }
        } catch {
          alert(`Could not extract "${file.name}". Please ensure it is a valid ZIP file.`);
        }
      } else if (isSupportedFile(file.name)) {
        const content = await readFileAsText(file);
        added.push({
          name: file.name,
          content,
          size: file.size,
        });
      }
    }

    if (added.length === 0) {
      alert('Please select valid HTML, CSS, JS, JSON, SVG, TXT, or ZIP files.');
      return;
    }

    setFiles((prev) => {
      const map = new Map(prev.map((f) => [f.name, f]));
      added.forEach((f) => map.set(f.name, f));
      return Array.from(map.values());
    });

    const preferred =
      added.find((f) => f.name.toLowerCase() === 'index.html') ||
      added.find((f) => /\.(html?)$/i.test(f.name)) ||
      added[0];

    setActiveFileName(preferred.name);
    setKey((k) => k + 1);
  };

  // ── Create Blank File ──────────────────────────────────────────────────────
  const handleCreateNewFile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newFileName.trim();
    if (!trimmed) return;

    const normalized = trimmed.includes('.') ? trimmed : `${trimmed}.html`;
    if (files.some((f) => f.name === normalized)) {
      setActiveFileName(normalized);
      setNewFileName('');
      setShowNewFileInput(false);
      return;
    }

    const newFile: ProjectFile = {
      name: normalized,
      content: '',
      size: 0,
    };

    setFiles((prev) => [...prev, newFile]);
    setActiveFileName(normalized);
    setNewFileName('');
    setShowNewFileInput(false);
  };

  // ── Update Active File Code ────────────────────────────────────────────────
  const handleCodeChange = (value: string) => {
    if (!activeFileName) return;
    const byteSize = new Blob([value]).size;
    setFiles((prev) =>
      prev.map((f) =>
        f.name === activeFileName ? { ...f, content: value, size: byteSize } : f
      )
    );
  };

  // ── Remove Single File ─────────────────────────────────────────────────────
  const handleRemoveFile = (name: string) => {
    setFiles((prev) => {
      const remaining = prev.filter((f) => f.name !== name);
      if (activeFileName === name) {
        const nextFile =
          remaining.find((f) => /\.(html?)$/i.test(f.name)) || remaining[0] || null;
        setActiveFileName(nextFile ? nextFile.name : null);
      }
      return remaining;
    });
    setKey((k) => k + 1);
  };

  // ── Remove All Files ───────────────────────────────────────────────────────
  const handleClearAllFiles = () => {
    setFiles([]);
    setActiveFileName(null);
    setKey((k) => k + 1);
  };

  // ── Export ZIP Archive ─────────────────────────────────────────────────────
  const handleZipExport = async () => {
    if (files.length === 0) return;
    const zip = new JSZip();
    files.forEach((f) => zip.file(f.name, f.content));
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'website-export.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Open Live Preview in New Tab ───────────────────────────────────────────
  const handleOpenNewTab = () => {
    if (!previewHtml) return;
    const blob = new Blob([previewHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
  };

  const viewportWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full',
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-4 rounded-2xl glass-panel border border-cyan-500/30 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 shadow-glow-cyan">
            <Monitor className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              HTML to Responsive Website Studio
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-cyan-300 border border-cyan-500/30">
                Multi-Device Tester
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Add or upload your HTML, CSS, JS, or ZIP files to edit, preview, and export across Desktop, Tablet, and Mobile viewports.
            </p>
          </div>
        </div>

        {/* Viewport Switcher Buttons */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            onClick={() => setDeviceMode('desktop')}
            className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              deviceMode === 'desktop'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Desktop 100%"
          >
            <Monitor className="w-4 h-4" />
            <span className="hidden sm:inline">Desktop</span>
          </button>
          <button
            onClick={() => setDeviceMode('tablet')}
            className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              deviceMode === 'tablet'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Tablet (768px)"
          >
            <Tablet className="w-4 h-4" />
            <span className="hidden sm:inline">Tablet</span>
          </button>
          <button
            onClick={() => setDeviceMode('mobile')}
            className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              deviceMode === 'mobile'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Mobile (375px)"
          >
            <Smartphone className="w-4 h-4" />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>
      </div>

      {/* Main Studio Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: File Manager, Code Editor & Actions */}
        <div className="lg:col-span-5 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={async (e) => {
              e.preventDefault();
              setIsDragging(false);
              await handleFilesAdded(e.dataTransfer.files);
            }}
            className={`p-4 rounded-2xl glass-card space-y-3 transition-colors ${
              isDragging ? 'border-cyan-400 bg-cyan-950/20' : ''
            }`}
          >
            {/* Top File Controls */}
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Add Files / ZIP</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".html,.htm,.css,.js,.json,.svg,.txt,.zip"
                  onChange={(e) => {
                    handleFilesAdded(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />

                <button
                  onClick={() => setShowNewFileInput((v) => !v)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 flex items-center gap-1 transition-colors"
                  title="Create a new blank file"
                >
                  <Plus className="w-3.5 h-3.5 text-cyan-400" />
                  <span>New File</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {files.length > 0 && (
                  <button
                    onClick={handleClearAllFiles}
                    className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-rose-500/10 transition-colors"
                    title="Remove all files"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                )}

                <button
                  onClick={() => setKey((prev) => prev + 1)}
                  disabled={!previewHtml}
                  className="text-slate-400 hover:text-cyan-300 disabled:opacity-40 text-xs flex items-center gap-1"
                  title="Refresh Preview"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reload</span>
                </button>
              </div>
            </div>

            {/* Inline New File Input */}
            {showNewFileInput && (
              <form onSubmit={handleCreateNewFile} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="e.g. index.html, style.css, app.js"
                  autoFocus
                  className="flex-1 bg-[#030611] border border-slate-700 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400 transition-colors"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewFileInput(false);
                    setNewFileName('');
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                  title="Cancel"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* File Tabs with Remove Buttons */}
            {files.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {files.map((file) => {
                  const isActive = file.name === activeFileName;
                  return (
                    <div
                      key={file.name}
                      className={`group flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg text-xs font-mono border transition-colors ${
                        isActive
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-bold'
                          : 'bg-slate-900/90 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveFileName(file.name)}
                        className="flex items-center gap-1.5 truncate max-w-[150px]"
                        title={`${file.name} (${formatBytes(file.size)})`}
                      >
                        <FileCode className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{file.name}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(file.name)}
                        className="p-0.5 rounded hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-colors"
                        title={`Remove ${file.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Code Editor OR Empty Dropzone */}
            {activeFile ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                  <span>
                    Editing: <strong className="text-cyan-300 font-mono">{activeFile.name}</strong> ({formatBytes(activeFile.size)})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(activeFile.name)}
                    className="text-rose-400 hover:text-rose-300 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove File</span>
                  </button>
                </div>
                <textarea
                  value={activeFile.content}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  placeholder={`Paste or write your ${activeFile.name} code here...`}
                  rows={14}
                  className="w-full bg-[#030611] border border-slate-800 rounded-xl p-3 font-mono text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
                />
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="h-[300px] border-2 border-dashed border-slate-700 hover:border-cyan-400/70 rounded-xl bg-[#030611]/80 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-colors group"
              >
                <FolderOpen className="w-10 h-10 text-slate-500 group-hover:text-cyan-400 transition-colors mb-3" />
                <p className="text-sm font-bold text-slate-200">
                  No files added yet
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Drag & drop or click here to upload HTML, CSS, JS, or ZIP files — or click <strong className="text-cyan-300">New File</strong> above to create a blank file.
                </p>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleZipExport}
                disabled={files.length === 0}
                className="flex-1 btn-neon-primary py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                <span>Export ZIP Archive</span>
              </button>

              <button
                onClick={handleOpenNewTab}
                disabled={!previewHtml}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 text-xs font-semibold flex items-center gap-1.5"
                title="Open live preview in a new browser tab"
              >
                <ExternalLink className="w-4 h-4 text-cyan-400" />
                <span>Preview Tab</span>
              </button>

              <button
                onClick={() => window.open('https://app.netlify.com/drop', '_blank', 'noopener')}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-300 text-xs font-semibold flex items-center gap-1.5"
                title="Export your ZIP and drop it on Netlify Drop for free instant hosting"
              >
                <UploadCloud className="w-4 h-4 text-cyan-400" />
                <span>Hosting</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Multi-Device Responsive Frame */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full p-2 sm:p-4 rounded-2xl glass-card flex flex-col items-center justify-center min-h-[440px] overflow-hidden">
            {/* Viewport Dimension Header */}
            <div className="w-full flex items-center justify-between text-[11px] text-slate-400 mb-2 px-2">
              <span>
                Viewport: <strong className="text-white capitalize">{deviceMode}</strong>
              </span>
              <span>
                {deviceMode === 'desktop'
                  ? 'Fluid 100%'
                  : deviceMode === 'tablet'
                  ? '768 × 1024'
                  : '375 × 667'}
              </span>
            </div>

            {/* Responsive Container */}
            <div
              className={`transition-all duration-300 border-2 border-cyan-500/40 rounded-xl shadow-2xl overflow-hidden bg-slate-950 ${viewportWidths[deviceMode]} h-[440px]`}
            >
              {previewHtml ? (
                <iframe
                  key={key}
                  srcDoc={previewHtml}
                  title="Website Live Viewport"
                  className="w-full h-full border-0 bg-white"
                  sandbox="allow-scripts"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-500">
                  <Monitor className="w-10 h-10 mb-3 opacity-40" />
                  <p className="text-xs font-semibold text-slate-400">
                    {files.length === 0
                      ? 'Add or upload an HTML file to see the live responsive preview.'
                      : 'Add an .html file (e.g. index.html) to preview your project.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
