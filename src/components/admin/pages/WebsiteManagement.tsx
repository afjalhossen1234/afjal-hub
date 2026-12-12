import React, { useState, useMemo } from 'react';
import { 
  Globe, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  ExternalLink, 
  Sparkles, 
  Check, 
  X, 
  Eye, 
  Star,
  Layers,
  Image as ImageIcon
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { WebsiteItem, CategoryId } from '../../../types/website';

export const WebsiteManagement: React.FC = () => {
  const { websites, addWebsite, updateWebsite, deleteWebsite, toggleWebsiteFeatured, categories } = useAdmin();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<WebsiteItem | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryId>('websites');
  const [formLogo, setFormLogo] = useState('');
  const [formBadge, setFormBadge] = useState<WebsiteItem['badge']>('Featured');
  const [formFeatured, setFormFeatured] = useState(true);
  const [formAllowsEmbed, setFormAllowsEmbed] = useState(false);

  const filteredWebsites = useMemo(() => {
    return websites.filter(site => {
      const matchesSearch = site.name.toLowerCase().includes(search.toLowerCase()) || 
                            site.description.toLowerCase().includes(search.toLowerCase()) ||
                            site.url.toLowerCase().includes(search.toLowerCase());
      const matchesCat = selectedCat === 'all' || site.category === selectedCat;
      return matchesSearch && matchesCat;
    });
  }, [websites, search, selectedCat]);

  const handleOpenAddModal = () => {
    setEditingSite(null);
    setFormName('');
    setFormUrl('');
    setFormDescription('');
    setFormCategory('websites');
    setFormLogo('https://www.google.com/favicon.ico');
    setFormBadge('Featured');
    setFormFeatured(true);
    setFormAllowsEmbed(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (site: WebsiteItem) => {
    setEditingSite(site);
    setFormName(site.name);
    setFormUrl(site.url);
    setFormDescription(site.description);
    setFormCategory(site.category);
    setFormLogo(site.logo);
    setFormBadge(site.badge);
    setFormFeatured(!!site.featured);
    setFormAllowsEmbed(!!site.allowsEmbed);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const catMeta = categories.find(c => c.id === formCategory);

    if (editingSite) {
      updateWebsite(editingSite.id, {
        name: formName,
        url: formUrl,
        description: formDescription,
        category: formCategory,
        categoryLabel: catMeta?.name || 'Websites',
        logo: formLogo,
        badge: formBadge,
        featured: formFeatured,
        allowsEmbed: formAllowsEmbed
      });
    } else {
      const newSite: WebsiteItem = {
        id: `site_${Date.now()}`,
        name: formName,
        url: formUrl,
        description: formDescription,
        category: formCategory,
        categoryLabel: catMeta?.name || 'Websites',
        logo: formLogo,
        badge: formBadge,
        rating: 4.8,
        visits: '10M',
        allowsEmbed: formAllowsEmbed,
        tags: [formCategory, 'verified'],
        featured: formFeatured,
        recentlyAdded: true
      };
      addWebsite(newSite);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}" from the Afjal Hub directory?`)) {
      deleteWebsite(id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Action Header */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Directory Operations
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Website Directory Management</h1>
          <p className="text-xs text-slate-400 mt-0.5">Publish, edit, feature and maintain indexed platforms across all categories.</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="btn-neon-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-glow-cyan"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Website</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 rounded-2xl glass-card flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, URL, description..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs text-slate-400 hidden sm:inline">Category:</span>
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Categories ({websites.length})</option>
            {categories.filter(c => c.id !== 'all').map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Websites Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#040817] text-slate-400">
                <th className="py-3 px-4 font-semibold">Website</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">URL</th>
                <th className="py-3 px-4 font-semibold">Badge</th>
                <th className="py-3 px-4 font-semibold">Featured</th>
                <th className="py-3 px-4 font-semibold">Embed Mode</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredWebsites.map(site => (
                <tr key={site.id} className="hover:bg-slate-900/40 text-slate-300 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={site.logo}
                        alt={site.name}
                        className="w-7 h-7 rounded-lg object-contain bg-slate-950 p-1 border border-slate-800"
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                      <div>
                        <span className="font-bold text-white block">{site.name}</span>
                        <span className="text-[10px] text-slate-400 line-clamp-1 max-w-[200px]">{site.description}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-cyan-300 font-medium">
                      {site.categoryLabel}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    <a href={site.url} target="_blank" rel="noreferrer" className="hover:text-cyan-300 flex items-center gap-1">
                      <span className="truncate max-w-[140px]">{site.url}</span>
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </a>
                  </td>
                  <td className="py-3 px-4">
                    {site.badge ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        {site.badge}
                      </span>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => toggleWebsiteFeatured(site.id)}
                      className={`p-1.5 rounded-lg border transition-all ${
                        site.featured
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-900 text-slate-600 border-slate-800'
                      }`}
                      title={site.featured ? 'Featured on Homepage' : 'Not Featured'}
                    >
                      <Star className={`w-3.5 h-3.5 ${site.featured ? 'fill-current' : ''}`} />
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] px-2 py-0.5 rounded ${
                      site.allowsEmbed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {site.allowsEmbed ? 'In-App Sandbox' : 'External Tab'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEditModal(site)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors"
                        title="Edit Website"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(site.id, site.name)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors"
                        title="Delete Website"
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

      {/* Add / Edit Website Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[#060D20] border border-cyan-500/40 rounded-3xl shadow-2xl p-6 z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>{editingSite ? 'Edit Website Details' : 'Add New Website to Directory'}</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Website Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. ChatGPT, GitHub, Canva"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Website URL</label>
                <input
                  type="url"
                  required
                  value={formUrl}
                  onChange={(e) => setFormUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Description</label>
                <textarea
                  rows={2}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief summary of what this platform offers..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    {categories.filter(c => c.id !== 'all').map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Badge Tag</label>
                  <select
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Popular">Popular</option>
                    <option value="Featured">Featured</option>
                    <option value="AI Powered">AI Powered</option>
                    <option value="Top Rated">Top Rated</option>
                    <option value="New">New</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Logo Image URL</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formLogo}
                    onChange={(e) => setFormLogo(e.target.value)}
                    placeholder="https://domain.com/favicon.ico"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                  {formLogo && (
                    <img src={formLogo} alt="Preview" className="w-8 h-8 rounded object-contain bg-slate-950 p-1 border border-slate-700 flex-shrink-0" />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-xs text-slate-200">Feature on Homepage</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                  <input
                    type="checkbox"
                    checked={formAllowsEmbed}
                    onChange={(e) => setFormAllowsEmbed(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-xs text-slate-200">Allow In-App Frame</span>
                </label>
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
                  {editingSite ? 'Save Changes' : 'Publish Website'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
