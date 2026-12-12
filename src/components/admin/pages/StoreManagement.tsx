import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Download, 
  CheckCircle2, 
  XCircle, 
  Star, 
  Image as ImageIcon,
  History,
  FileCheck
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { StoreApp } from '../../../types/store';

export const StoreManagement: React.FC = () => {
  const { storeApps, addStoreApp, updateStoreApp, deleteStoreApp } = useAdmin();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<StoreApp | null>(null);

  // Form State
  const [appName, setAppName] = useState('');
  const [developer, setDeveloper] = useState('');
  const [category, setCategory] = useState('Productivity');
  const [icon, setIcon] = useState('');
  const [version, setVersion] = useState('1.0.0');
  const [size, setSize] = useState('12.4 MB');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');

  const filteredApps = storeApps.filter(app =>
    app.name.toLowerCase().includes(search.toLowerCase()) ||
    app.developer.toLowerCase().includes(search.toLowerCase()) ||
    app.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenAdd = () => {
    setEditingApp(null);
    setAppName('');
    setDeveloper('Afjal Hub Team');
    setCategory('Productivity');
    setIcon('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80');
    setVersion('1.0.0');
    setSize('14.2 MB');
    setSummary('');
    setDescription('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (app: StoreApp) => {
    setEditingApp(app);
    setAppName(app.name);
    setDeveloper(app.developer);
    setCategory(app.category);
    setIcon(app.icon);
    setVersion(app.version);
    setSize(app.size);
    setSummary(app.summary);
    setDescription(app.description);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingApp) {
      updateStoreApp(editingApp.id, {
        name: appName,
        developer,
        category,
        icon,
        version,
        size,
        summary,
        description
      });
    } else {
      const newApp: StoreApp = {
        id: `app_${Date.now()}`,
        name: appName,
        developer,
        category,
        icon,
        rating: 4.8,
        downloads: '1.2K',
        size,
        version,
        updatedDate: 'Just now',
        summary,
        description,
        screenshots: [
          'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=600&auto=format&fit=crop&q=80'
        ],
        features: ['Verified safe package', 'Offline support'],
        changelog: [{ version, date: '2026-11-17', notes: ['Initial public release'] }],
        downloadUrl: '#',
        featured: true,
        popular: false,
        recentlyAdded: true
      };
      addStoreApp(newApp);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete app "${name}" from the store catalog?`)) {
      deleteStoreApp(id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Distribution Hub
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Afjal Hub Store Management</h1>
          <p className="text-xs text-slate-400 mt-0.5">Publish mobile APKs, approve submitted applications, curate screenshots and maintain releases.</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn-neon-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-glow-cyan"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New App</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-3 rounded-2xl glass-card flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applications by name, developer, category..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
        <span className="text-xs text-slate-400 font-mono hidden sm:inline">
          Catalog: <strong className="text-cyan-300">{storeApps.length}</strong> Apps
        </span>
      </div>

      {/* Apps Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#040817] text-slate-400">
                <th className="py-3 px-4 font-semibold">Application</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Version</th>
                <th className="py-3 px-4 font-semibold">Size</th>
                <th className="py-3 px-4 font-semibold">Downloads</th>
                <th className="py-3 px-4 font-semibold">Rating</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredApps.map(app => (
                <tr key={app.id} className="hover:bg-slate-900/40 text-slate-300 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={app.icon}
                        alt={app.name}
                        className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                      />
                      <div>
                        <span className="font-bold text-white block">{app.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{app.developer}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-cyan-300">
                      {app.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-white">
                    v{app.version}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    {app.size}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-cyan-300">
                    {app.downloads}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1 text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span className="font-bold">{app.rating}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(app)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors"
                        title="Edit App"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(app.id, app.name)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors"
                        title="Delete App"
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

      {/* Add / Edit App Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[#060D20] border border-cyan-500/40 rounded-3xl shadow-2xl p-6 z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-pink-400" />
                <span>{editingApp ? 'Edit App Details' : 'Publish Application to Store'}</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Application Name</label>
                <input
                  type="text"
                  required
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="e.g. Neon Code Runner"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Developer Name</label>
                  <input
                    type="text"
                    required
                    value={developer}
                    onChange={(e) => setDeveloper(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Productivity">Productivity</option>
                    <option value="Developer Tools">Developer Tools</option>
                    <option value="Security">Security</option>
                    <option value="AI Tools">AI Tools</option>
                    <option value="Utilities">Utilities</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Version Tag</label>
                  <input
                    type="text"
                    required
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="1.0.0"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">APK Binary Size</label>
                  <input
                    type="text"
                    required
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="12.5 MB"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Icon Image URL</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                  {icon && (
                    <img src={icon} alt="Icon Preview" className="w-8 h-8 rounded-lg object-cover border border-slate-700 flex-shrink-0" />
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Short Summary</label>
                <input
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="One sentence description for catalog cards..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Full Description</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Comprehensive application overview..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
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
                  {editingApp ? 'Save Changes' : 'Publish to Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
