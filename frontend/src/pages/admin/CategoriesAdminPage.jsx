import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Tag } from 'lucide-react'
import { adminGetCategories, adminCreateCategory, adminUpdateCategory, adminDeleteCategory } from '../../api/products'
import toast from 'react-hot-toast'

const EMPTY = { name: '', description: '', image: '', is_active: true }

export default function CategoriesAdminPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = () => { setLoading(true); adminGetCategories().then(r => setCategories(r.data)).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true) }
  const openEdit = c => { setEditing(c); setForm(c); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditing(null); setForm(EMPTY) }

  const handleSave = async () => {
    if (!form.name) { toast.error('Category name is required'); return }
    setSaving(true)
    try {
      if (editing) { await adminUpdateCategory(editing.id, form); toast.success('Category updated!') }
      else { await adminCreateCategory(form); toast.success('Category created!') }
      closeModal(); load()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  const handleDelete = async id => {
    if (!confirm('Delete this category?')) return
    await adminDeleteCategory(id); toast.success('Deleted'); load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-black text-slate-900">Categories</h2><p className="text-sm text-slate-500">{categories.length} categories</p></div>
        <motion.button whileHover={{ scale: 1.05 }} onClick={openCreate}
          className="flex items-center gap-2 gradient-orange text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-orange-500/30 text-sm">
          <Plus size={16} /> Add Category
        </motion.button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, i) => (
          <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 group">
            <div className="relative h-36 overflow-hidden">
              {cat.image ? (
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
                  <Tag size={32} className="text-orange-300" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(cat)} className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-600 hover:text-blue-500 shadow-sm"><Pencil size={13} /></button>
                <button onClick={() => handleDelete(cat.id)} className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-600 hover:text-red-500 shadow-sm"><Trash2 size={13} /></button>
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-slate-900">{cat.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${cat.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                  {cat.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-2">{cat.description || 'No description'}</p>
              <p className="text-xs font-semibold text-orange-500">{cat.products_count || 0} products</p>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeModal} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md z-10 p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-black text-slate-900">{editing ? 'Edit Category' : 'Add Category'}</h3>
                <button onClick={closeModal}><X size={20} className="text-slate-400" /></button>
              </div>
              <div className="space-y-4">
                {[['name', 'Category Name *', 'text'], ['image', 'Image URL', 'text'], ['description', 'Description', 'text']].map(([key, label, type]) => (
                  <div key={key}>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">{label}</label>
                    {key === 'description' ? (
                      <textarea value={form[key] || ''} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} rows={3}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400 resize-none" />
                    ) : (
                      <input type={type} value={form[key] || ''} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400" />
                    )}
                  </div>
                ))}
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`w-10 h-6 rounded-full transition-colors ${form.is_active ? 'bg-orange-500' : 'bg-slate-200'}`} onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}>
                    <div className="w-5 h-5 bg-white rounded-full shadow-sm mt-0.5 transition-transform" style={{ transform: form.is_active ? 'translateX(18px)' : 'translateX(2px)' }} />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Active</span>
                </label>
                <div className="flex gap-3 pt-2">
                  <button onClick={closeModal} className="flex-1 border border-slate-200 text-slate-700 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                  <motion.button whileHover={{ scale: 1.02 }} onClick={handleSave} disabled={saving}
                    className="flex-1 gradient-orange text-white py-3 rounded-xl font-bold text-sm shadow-lg disabled:opacity-70">
                    {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create'}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
