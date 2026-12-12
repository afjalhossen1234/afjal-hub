import React, { useState, useEffect } from 'react';
import { 
  Code2, 
  Play, 
  RotateCw, 
  Save, 
  FolderDown, 
  FileCode, 
  Sparkles, 
  Terminal,
  CheckCircle2,
  Trash2
} from 'lucide-react';

interface CodeProject {
  id: string;
  name: string;
  html: string;
  css: string;
  js: string;
  updatedAt: string;
}

const PRESETS: Record<string, { name: string; html: string; css: string; js: string }> = {
  neonButton: {
    name: 'Cyberpunk Glowing Button',
    html: `<div class="container">
  <button id="cyberBtn" class="cyber-btn">
    <span class="glitch">AFJAL HUB</span>
    <span class="tag">PRO</span>
  </button>
  <p id="clickMsg"></p>
</div>`,
    css: `body {
  margin: 0;
  background: #030712;
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  font-family: sans-serif;
}
.container { text-align: center; }
.cyber-btn {
  padding: 16px 36px;
  background: linear-gradient(135deg, #00f5ff, #3b82f6, #a855f7);
  border: none;
  border-radius: 999px;
  color: #fff;
  font-weight: 800;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 0 25px rgba(0, 245, 255, 0.6);
  transition: all 0.3s ease;
}
.cyber-btn:hover {
  transform: scale(1.08);
  box-shadow: 0 0 40px rgba(168, 85, 247, 0.8);
}
.tag {
  background: rgba(0,0,0,0.4);
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: 8px;
}
#clickMsg { color: #00f5ff; margin-top: 20px; font-weight: bold; }`,
    js: `const btn = document.getElementById('cyberBtn');
const msg = document.getElementById('clickMsg');
let count = 0;

btn.addEventListener('click', () => {
  count++;
  msg.innerText = '⚡ Activated ' + count + ' time(s)! System hyperdrive engaged.';
});`
  },
  neonClock: {
    name: 'Neon Digital Clock',
    html: `<div class="clock-box">
  <div class="glow-text" id="time">00:00:00</div>
  <div class="date-text" id="date">Afjal Hub Realtime Clock</div>
</div>`,
    css: `body {
  margin: 0;
  background: #050b18;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  font-family: monospace;
}
.clock-box {
  background: rgba(10, 16, 32, 0.8);
  border: 1px solid rgba(0, 245, 255, 0.4);
  padding: 40px;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 0 35px rgba(0, 245, 255, 0.3);
}
.glow-text {
  font-size: 48px;
  font-weight: bold;
  color: #00f5ff;
  text-shadow: 0 0 20px #00f5ff;
}
.date-text {
  margin-top: 12px;
  color: #a855f7;
  font-size: 14px;
}`,
    js: `function updateClock() {
  const now = new Date();
  document.getElementById('time').innerText = now.toLocaleTimeString();
  document.getElementById('date').innerText = now.toDateString();
}
setInterval(updateClock, 1000);
updateClock();`
  }
};

export const CodeEditor: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [html, setHtml] = useState(PRESETS.neonButton.html);
  const [css, setCss] = useState(PRESETS.neonButton.css);
  const [js, setJs] = useState(PRESETS.neonButton.js);
  const [projectName, setProjectName] = useState('Cyber Project 1');
  const [savedProjects, setSavedProjects] = useState<CodeProject[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_code_projects');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [compiledSrcDoc, setCompiledSrcDoc] = useState('');
  const [saveToast, setSaveToast] = useState(false);

  // Compile full HTML doc
  const handleRun = () => {
    const combined = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>${css}</style>
        </head>
        <body>
          ${html}
          <script>
            try {
              ${js}
            } catch(err) {
              console.error(err);
            }
          </script>
        </body>
      </html>
    `;
    setCompiledSrcDoc(combined);
  };

  useEffect(() => {
    handleRun();
  }, []);

  const handleSaveProject = () => {
    const newProj: CodeProject = {
      id: `proj-${Date.now()}`,
      name: projectName,
      html,
      css,
      js,
      updatedAt: new Date().toLocaleTimeString()
    };
    const updated = [newProj, ...savedProjects.filter(p => p.name !== projectName)].slice(0, 10);
    setSavedProjects(updated);
    localStorage.setItem('afjal_code_projects', JSON.stringify(updated));
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleLoadProject = (proj: CodeProject) => {
    setProjectName(proj.name);
    setHtml(proj.html);
    setCss(proj.css);
    setJs(proj.js);
    setTimeout(handleRun, 100);
  };

  const handleLoadPreset = (key: string) => {
    const p = PRESETS[key];
    if (!p) return;
    setProjectName(p.name);
    setHtml(p.html);
    setCss(p.css);
    setJs(p.js);
    setTimeout(handleRun, 100);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-4 rounded-2xl glass-panel border border-cyan-500/30 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 shadow-glow-cyan">
            <Code2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Live Code Sandbox & Web Playground
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30">
                Interactive Engine
              </span>
            </h3>
            <p className="text-xs text-slate-400">Write HTML, CSS and JavaScript with instant live rendering, presets and local storage project saves.</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            className="btn-neon-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-glow-cyan"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Run Code</span>
          </button>

          <button
            onClick={handleSaveProject}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5 text-cyan-400" />
            <span>Save Project</span>
          </button>
        </div>
      </div>

      {saveToast && (
        <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4" />
          <span>Project "{projectName}" saved to local storage!</span>
        </div>
      )}

      {/* Main 2-Col Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Code Tabs & Editor */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl glass-card overflow-hidden flex flex-col h-[460px]">
            
            {/* Tab Header */}
            <div className="bg-[#040817] px-3 py-2 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveTab('html')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                    activeTab === 'html'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  HTML
                </button>
                <button
                  onClick={() => setActiveTab('css')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                    activeTab === 'css'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  CSS
                </button>
                <button
                  onClick={() => setActiveTab('js')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                    activeTab === 'js'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  JavaScript
                </button>
              </div>

              {/* Starter Presets Dropdown */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 text-[11px]">Template:</span>
                <button
                  onClick={() => handleLoadPreset('neonButton')}
                  className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-cyan-300 hover:bg-slate-700"
                >
                  Button
                </button>
                <button
                  onClick={() => handleLoadPreset('neonClock')}
                  className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-purple-300 hover:bg-slate-700"
                >
                  Clock
                </button>
              </div>
            </div>

            {/* Active Code Tab Area */}
            <div className="flex-1 p-2 bg-[#020614]">
              {activeTab === 'html' && (
                <textarea
                  value={html}
                  onChange={(e) => setHtml(e.target.value)}
                  className="w-full h-full bg-transparent text-slate-200 font-mono text-xs p-2 focus:outline-none resize-none leading-relaxed"
                  placeholder="<!-- Write HTML code here -->"
                />
              )}
              {activeTab === 'css' && (
                <textarea
                  value={css}
                  onChange={(e) => setCss(e.target.value)}
                  className="w-full h-full bg-transparent text-cyan-300 font-mono text-xs p-2 focus:outline-none resize-none leading-relaxed"
                  placeholder="/* Write CSS styles here */"
                />
              )}
              {activeTab === 'js' && (
                <textarea
                  value={js}
                  onChange={(e) => setJs(e.target.value)}
                  className="w-full h-full bg-transparent text-amber-300 font-mono text-xs p-2 focus:outline-none resize-none leading-relaxed"
                  placeholder="// Write JavaScript code here"
                />
              )}
            </div>

            {/* Editor Footer */}
            <div className="bg-[#040817] px-3 py-1.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-mono">{activeTab.toUpperCase()} Mode</span>
              <span className="text-cyan-400">Click "Run Code" to refresh output</span>
            </div>

          </div>
        </div>

        {/* Right Column: Live Output Sandbox */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl glass-card overflow-hidden flex flex-col h-[460px] border border-cyan-500/30 shadow-glow-cyan">
            {/* Output Header */}
            <div className="bg-[#040817] px-3 py-2 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Live Sandbox Output</span>
              </span>
              <button
                onClick={handleRun}
                className="text-slate-400 hover:text-cyan-300 text-xs flex items-center gap-1"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Rerun</span>
              </button>
            </div>

            {/* Output Iframe */}
            <div className="flex-1 w-full bg-black">
              <iframe
                srcDoc={compiledSrcDoc}
                title="Code Sandbox Result"
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-modals"
              />
            </div>
          </div>
        </div>

      </div>

      {/* Saved Projects Bar */}
      {savedProjects.length > 0 && (
        <div className="p-4 rounded-2xl glass-card space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Saved Projects</h4>
          <div className="flex flex-wrap gap-2">
            {savedProjects.map(proj => (
              <div
                key={proj.id}
                onClick={() => handleLoadProject(proj)}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-xs text-white cursor-pointer flex items-center gap-2 transition-all"
              >
                <span>{proj.name}</span>
                <span className="text-[10px] text-slate-500">{proj.updatedAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
