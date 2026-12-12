import React, { useState } from 'react';
import { 
  Wrench, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Zap, 
  Code2, 
  Smartphone, 
  Globe, 
  Layout, 
  Activity,
  Layers
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { DevToolItem } from '../../../data/devtoolsData';

export const DevToolsManagement: React.FC = () => {
  const { devTools, addDevTool, updateDevTool, deleteDevTool } = useAdmin();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<DevToolItem | null>(null);

  // Form State
  const [toolId, setToolId] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'mobile' | 'web' | 'editor' | 'utility'>('mobile');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [badge, setBadge] = useState<DevToolItem['badge']>('Popular');
  const [feature1, setFeature1] = useState('');
  const [feature2, setFeature2] = useState('');

  const handleOpenAdd = () => {
    setEditingTool(null);
    setToolId('');
    setName('');
    setCategory('mobile');
    setTagline('');
    setDescription('');
    setBadge('New');
    setFeature1('Cloud compilation');
    setFeature2('Direct download');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tool: DevToolItem) => {
    setEditingTool(tool);
    setToolId(tool.id);
    setName(tool.name);
    setCategory(tool.category);
    setTagline(tool.tagline);
    setDescription(tool.description);
    setBadge(tool.badge);
    setFeature1(tool.features[0] || '');
    setFeature2(tool.features[1] || '');
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTool) {
      updateDevTool(editingTool.id, {
        name,
        category,
        tagline,
        description,
        badge,
        features: [feature1, feature2].filter(Boolean)
      });
    } else {
      const validId = toolId || name.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const newTool: DevToolItem = {
        id: validId,
        name,
        nameBn: name,
        category,
        tagline,
        taglineBn: tagline,
        description,
        descriptionBn: description,
        iconName: category === 'mobile' ? 'Smartphone' : category === 'web' ? 'Globe' : 'Code2',
        badge,
        features: [feature1, feature2].filter(Boolean)
      };
      addDevTool(newTool);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, toolName: string) => {
    if (confirm(`Remove "${toolName}" from the developer studio suite?`)) {
      deleteDevTool(id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Developer Infrastructure
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Developer Tools Studio Management</h1>
          <p className="text-xs text-slate-400 mt-0.5">Maintain compiler engines, configure build generators, and inspect studio utilization.</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn-neon-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-glow-cyan"
        >
          <Plus className="w-4 h-4" />
          <span>Add Developer Tool</span>
        </button>
      </div>

      {/* Tools Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {devTools.map(tool => (
          <div key={tool.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between group">
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400">
                  <Code2 className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                    {tool.category}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">
                    {tool.badge}
                  </span>
                </div>
              </div>

              <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                {tool.name}
              </h3>
              <p className="text-xs text-slate-300 mt-1 line-clamp-2">{tool.tagline}</p>

              <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-1">
                {tool.features.map(f => (
                  <div key={f} className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500">Slug: {tool.id}</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenEdit(tool)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors"
                  title="Edit Tool"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(tool.id, tool.name)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors"
                  title="Remove Tool"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Tool Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[#060D20] border border-cyan-500/40 rounded-3xl shadow-2xl p-6 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Wrench className="w-4 h-4 text-cyan-400" />
                <span>{editingTool ? 'Edit Developer Tool' : 'Register New Developer Studio'}</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              {!editingTool && (
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Tool Identifier Slug</label>
                  <input
                    type="text"
                    required
                    value={toolId}
                    onChange={(e) => setToolId(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'))}
                    placeholder="e.g. rust-to-wasm, docker-runner"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Studio Tool Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rust WebAssembly Compiler"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="mobile">Mobile (APK)</option>
                    <option value="web">Web (PWA / HTML)</option>
                    <option value="editor">Sandbox Editor</option>
                    <option value="utility">Utility Pipeline</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Badge Tag</label>
                  <select
                    value={badge}
                    onChange={(e) => setBadge(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Popular">Popular</option>
                    <option value="Pro">Pro</option>
                    <option value="Free">Free</option>
                    <option value="New">New</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Tagline</label>
                <input
                  type="text"
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Short one-line feature highlight..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Full Description</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="In-depth studio technical description..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Feature Bullet 1</label>
                  <input
                    type="text"
                    value={feature1}
                    onChange={(e) => setFeature1(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Feature Bullet 2</label>
                  <input
                    type="text"
                    value={feature2}
                    onChange={(e) => setFeature2(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-neon-primary px-5 py-2 rounded-xl text-xs font-bold shadow-glow-cyan"
                >
                  {editingTool ? 'Save Changes' : 'Register Studio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
