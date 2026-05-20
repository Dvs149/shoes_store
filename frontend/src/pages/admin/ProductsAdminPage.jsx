import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Pencil, Trash2, X, Package, Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { adminGetProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct, adminGetCategories } from '../../api/products'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const SIZES = ['5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12', '13']
const COLORS = ['#000000', '#FFFFFF', '#FF6B6B', '#4ECDC4', '#FFD93D', '#2C3E50', '#E74C3C', '#8B4513', '#808080', '#FF6B35', '#87CEEB', '#2ECC71']
const EMPTY = { name: '', brand: '', price: '', sale_price: '', stock: '', description: '', category_id: '', sizes: [], colors: [], color_images: {}, featured_image: '', is_featured: false, is_active: true }

export default function ProductsAdminPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    adminGetProducts({ search, page }).then(r => { setProducts(r.data.data); setPagination(r.data) }).finally(() => setLoading(false))
  }, [search, page])

  useEffect(() => { load() }, [load])
  useEffect(() => { adminGetCategories().then(r => setCategories(r.data)) }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true) }
  const openEdit = p => { setEditing(p); setForm({ ...p, sizes: (p.sizes || []).map(String), colors: p.colors || [], color_images: p.color_images || {} }); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditing(null); setForm(EMPTY) }

  const toggleSize = size => setForm(f => ({ ...f, sizes: f.sizes.includes(size) ? f.sizes.filter(s => s !== size) : [...f.sizes, size] }))
  const toggleColor = color => setForm(f => ({ ...f, colors: f.colors.includes(color) ? f.colors.filter(c => c !== color) : [...f.colors, color] }))

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category_id || !form.stock) { toast.error('Fill all required fields'); return }
    setSaving(true)
    // Strip empty color image entries before sending
    const payload = {
      ...form,
      color_images: Object.fromEntries(
        Object.entries(form.color_images || {}).filter(([, v]) => v && v.trim())
      )
    }
    try {
      if (editing) {
        await adminUpdateProduct(editing.id, payload)
        toast.success('Product updated!')
      } else {
        await adminCreateProduct(payload)
        toast.success('Product created!')
      }
      closeModal(); load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async id => {
    if (!confirm('Delete this product?')) return
    await adminDeleteProduct(id)
    toast.success('Product deleted')
    load()
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Products</h2>
          <p className="text-sm text-slate-500">{pagination.total || 0} total products</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} onClick={openCreate}
          className="flex items-center gap-2 gradient-orange text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-orange-500/30 text-sm">
          <Plus size={16} /> Add Product
        </motion.button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm max-w-sm">
        <Search size={15} className="text-slate-400" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search products..."
          className="flex-1 text-sm outline-none bg-transparent" />
      </div>

      {/* Table */}
      {loading ? <LoadingSpinner text="Loading products..." /> : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Product', 'Category', 'Price', 'Stock', 'Status', 'Featured', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-16 text-slate-400">No products found</td></tr>
                )}
                {products.map(product => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={product.featured_image} alt={product.name} className="w-10 h-10 rounded-xl object-cover bg-slate-50" />
                        <div>
                          <p className="text-sm font-bold text-slate-900 leading-tight">{product.name}</p>
                          <p className="text-xs text-slate-400">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{product.category?.name}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-slate-900">${parseFloat(product.sale_price || product.price).toFixed(2)}</p>
                      {product.sale_price && <p className="text-xs text-slate-400 line-through">${parseFloat(product.price).toFixed(2)}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${product.stock > 10 ? 'bg-emerald-50 text-emerald-600' : product.stock > 0 ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-500'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold ${product.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {product.is_featured && <Star size={14} className="text-amber-400 fill-amber-400" />}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(product)} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.last_page > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <p className="text-xs text-slate-500">Showing {products.length} of {pagination.total}</p>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-orange-50 hover:border-orange-300 text-slate-600">
                  <ChevronLeft size={14} />
                </button>
                <button disabled={page === pagination.last_page} onClick={() => setPage(p => p + 1)}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-orange-50 hover:border-orange-300 text-slate-600">
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closeModal} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10">
              <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                <h2 className="font-black text-slate-900 flex items-center gap-2"><Package size={18} className="text-orange-500" />{editing ? 'Edit Product' : 'Add Product'}</h2>
                <button onClick={closeModal} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
              </div>
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['name', 'Product Name *', 'text', 'col-span-2'],
                    ['brand', 'Brand', 'text', 'col-span-1'],
                    ['price', 'Price *', 'number', 'col-span-1'],
                    ['sale_price', 'Sale Price', 'number', 'col-span-1'],
                    ['stock', 'Stock *', 'number', 'col-span-1'],
                    ['featured_image', 'Image URL', 'text', 'col-span-2'],
                  ].map(([key, label, type, span]) => (
                    <div key={key} className={span}>
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">{label}</label>
                      <input type={type} value={form[key] || ''} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400 transition-colors" />
                    </div>
                  ))}
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Category *</label>
                    <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400">
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                        Sizes
                        {form.sizes?.length > 0 && (
                          <span className="ml-2 px-1.5 py-0.5 bg-orange-100 text-orange-600 rounded-md text-xs font-bold">
                            {form.sizes.length} selected
                          </span>
                        )}
                      </label>
                      {form.sizes?.length > 0 && (
                        <button type="button" onClick={() => setForm(f => ({ ...f, sizes: [] }))}
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors">
                          Clear all
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {SIZES.map(size => (
                        <button key={size} type="button" onClick={() => toggleSize(size)}
                          className={`w-10 h-10 rounded-lg text-xs font-bold border-2 transition-all ${form.sizes?.includes(size) ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-200' : 'border-slate-200 text-slate-600 hover:border-orange-300 hover:text-orange-500'}`}>
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">Colors</label>
                    <div className="flex flex-wrap gap-2">
                      {COLORS.map(color => (
                        <button key={color} type="button" onClick={() => toggleColor(color)} style={{ backgroundColor: color }}
                          className={`w-8 h-8 rounded-full border-4 transition-all ${form.colors?.includes(color) ? 'border-orange-500 scale-110' : 'border-slate-200'} shadow-sm`} />
                      ))}
                    </div>
                  </div>
                  {form.colors?.length > 0 && (
                    <div className="col-span-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">
                        Color Images <span className="normal-case font-normal text-slate-400">(image URL per color)</span>
                      </label>
                      <div className="space-y-2">
                        {form.colors.map(color => (
                          <div key={color} className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full border-2 border-white shadow shrink-0" style={{ backgroundColor: color }} />
                            <input
                              type="text"
                              value={form.color_images?.[color] || ''}
                              onChange={e => setForm(f => ({ ...f, color_images: { ...f.color_images, [color]: e.target.value } }))}
                              placeholder={`Image URL for ${color}`}
                              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-orange-400 transition-colors"
                            />
                            {form.color_images?.[color] && (
                              <img src={form.color_images[color]} alt="" className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0" onError={e => e.target.style.display='none'} />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Description</label>
                    <textarea value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400 resize-none" />
                  </div>
                  <div className="flex items-center gap-6">
                    {[['is_featured', 'Featured'], ['is_active', 'Active']].map(([key, label]) => (
                      <button key={key} type="button" onClick={() => setForm(f => ({ ...f, [key]: !f[key] }))}
                        className="flex items-center gap-3 group">
                        <div className={`relative w-11 h-6 rounded-full transition-all duration-300 ${form[key] ? 'bg-orange-500 shadow-md shadow-orange-200' : 'bg-slate-200'}`}>
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${form[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                        </div>
                        <span className={`text-sm font-semibold transition-colors ${form[key] ? 'text-slate-800' : 'text-slate-400'}`}>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={closeModal} className="flex-1 border border-slate-200 text-slate-700 py-3 rounded-xl font-semibold">Cancel</button>
                  <motion.button whileHover={{ scale: 1.02 }} onClick={handleSave} disabled={saving}
                    className="flex-1 gradient-orange text-white py-3 rounded-xl font-bold shadow-lg disabled:opacity-70">
                    {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Product'}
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
