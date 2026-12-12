import React, { useState } from 'react';
import { 
  Layers, 
  Plus, 
  Edit, 
  Trash2, 
  X, 
  Globe, 
  Wrench, 
  Cpu, 
  ShieldCheck, 
  GraduationCap, 
  Gamepad2, 
  Code 
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { CategoryMeta } from '../../../data/categoriesData';
import { CategoryId } from '../../../types/website';

export const CategoryManagement: React.FC = () => {
  const { categories, addCategory, updateCategory, deleteCategory } = useAdmin();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryMeta | null>(null);

  // Form State
  const [catId, setCatId] = useState('');
  const [catName, setCatName] = useState('');
  const [catNameBn, setCatNameBn] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catGradient, setCatGradient] = useState('from-cyan-500 to-blue-600');

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setCatId('');
    setCatName('');
    setCatNameBn('');
    setCatDesc('');
    setCatGradient('from-cyan-500 to-blue-600');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: CategoryMeta) => {
    setEditingCategory(cat);
    setCatId(cat.id);
    setCatName(cat.name);
    setCatNameBn(cat.nameBn);
    setCatDesc(cat.description);
    setCatGradient(cat.gradient);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      updateCategory(editingCategory.id, {
        name: catName,
        nameBn: catNameBn,
        description: catDesc,
        gradient: catGradient
      });
    } else {
      const validId = (catId || catName.toLowerCase().replace(/[^a-z0-9]/g, '-')) as CategoryId;
      const newCat: CategoryMeta = {
        id: validId,
        name: catName,
        nameBn: catNameBn || catName,
        iconName: 'Layers',
        count: 0,
        gradient: catGradient,
        description: catDesc,
        descriptionBn: catDesc
      };
      addCategory(newCat);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: CategoryId, name: string) => {
    if (confirm(`Are you sure you want to delete category "${name}"? Websites under this category will need reallocation.`)) {
      deleteCategory(id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Taxonomy & Structure
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Platform Category Management</h1>
          <p className="text-xs text-slate-400 mt-0.5">Define, localize, and organize classification trees across Afjal Hub.</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn-neon-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-glow-cyan"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(cat => (
          <div key={cat.id} className="p-5 rounded-2xl glass-card flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${cat.gradient} p-2 text-white shadow-lg`}>
                  <Layers className="w-full h-full" />
                </div>
                <span className="text-xs font-mono font-bold text-cyan-300 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                  {cat.count} listings
                </span>
              </div>

              <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                {cat.name} <span className="text-xs text-slate-400 font-normal">({cat.nameBn})</span>
              </h3>
              <p className="text-xs text-slate-300 mt-1 line-clamp-2">{cat.description}</p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-[10px] text-slate-500 font-mono">ID: {cat.id}</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenEdit(cat)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors"
                  title="Edit Category"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                {cat.id !== 'all' && (
                  <button
                    onClick={() => handleDelete(cat.id, cat.name)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-md bg-[#060D20] border border-cyan-500/40 rounded-3xl shadow-2xl p-6 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>{editingCategory ? 'Edit Category' : 'Create New Category'}</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              {!editingCategory && (
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Category Slug / ID</label>
                  <input
                    type="text"
                    required
                    value={catId}
                    onChange={(e) => setCatId(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'))}
                    placeholder="e.g. ai-tools, security"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Category Name (English)</label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Artificial Intelligence"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Category Name (Bengali বাংলা)</label>
                <input
                  type="text"
                  required
                  value={catNameBn}
                  onChange={(e) => setCatNameBn(e.target.value)}
                  placeholder="e.g. কৃত্রিম বুদ্ধিমত্তা"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Description</label>
                <textarea
                  rows={2}
                  required
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Summary of this category..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Accent Gradient</label>
                <select
                  value={catGradient}
                  onChange={(e) => setCatGradient(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="from-cyan-500 to-blue-600">Cyan to Blue</option>
                  <option value="from-purple-500 to-pink-500">Purple to Pink</option>
                  <option value="from-emerald-500 to-cyan-500">Emerald to Cyan</option>
                  <option value="from-amber-400 to-orange-500">Amber to Orange</option>
                  <option value="from-violet-500 to-fuchsia-500">Violet to Fuchsia</option>
                </select>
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
                  {editingCategory ? 'Save Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
