import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SlidersHorizontal, Grid3X3, List, ChevronDown, X, Search } from 'lucide-react'
import { getProducts, getCategories } from '../../api/products'
import ProductCard from '../../components/store/ProductCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filterOpen, setFilterOpen] = useState(false)
  const [view, setView] = useState('grid')

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    min_price: '',
    max_price: '',
    sort: 'newest',
    page: 1,
  })

  useEffect(() => { getCategories().then(r => setCategories(r.data)) }, [])

  // Sync category filter when navbar links change the URL
  useEffect(() => {
    const categoryFromUrl = searchParams.get('category') || ''
    const searchFromUrl = searchParams.get('search') || ''
    setFilters(f => {
      if (f.category === categoryFromUrl && f.search === searchFromUrl) return f
      return { ...f, category: categoryFromUrl, search: searchFromUrl, page: 1 }
    })
  }, [searchParams])

  useEffect(() => {
    setLoading(true)
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
    getProducts(params).then(r => {
      setProducts(r.data.data)
      setPagination(r.data)
    }).finally(() => setLoading(false))
  }, [filters])

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }))

  const clearFilters = () => setFilters({ search: '', category: '', min_price: '', max_price: '', sort: 'newest', page: 1 })

  const activeFiltersCount = [filters.category, filters.min_price, filters.max_price].filter(Boolean).length

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-black text-slate-900 mb-2">
            {filters.category
              ? (categories.find(c => c.slug === filters.category)?.name || filters.category) + ' Shoes'
              : 'All Shoes'}
          </h1>
          <p className="text-slate-500">{pagination.total || 0} products found</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex-1 min-w-64">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
              <Search size={16} className="text-slate-400" />
              <input value={filters.search} onChange={e => setFilter('search', e.target.value)}
                placeholder="Search shoes..." className="flex-1 text-sm outline-none bg-transparent" />
              {filters.search && <button onClick={() => setFilter('search', '')}><X size={14} className="text-slate-400" /></button>}
            </div>
          </div>

          <button onClick={() => setFilterOpen(!filterOpen)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
              filterOpen ? 'bg-orange-500 text-white border-orange-500' : 'bg-white border-slate-200 text-slate-700'
            }`}>
            <SlidersHorizontal size={15} /> Filters
            {activeFiltersCount > 0 && <span className="bg-orange-100 text-orange-600 text-xs px-1.5 py-0.5 rounded-full">{activeFiltersCount}</span>}
          </button>

          <select value={filters.sort} onChange={e => setFilter('sort', e.target.value)}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none cursor-pointer shadow-sm">
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <div className="flex bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <button onClick={() => setView('grid')} className={`p-2.5 ${view === 'grid' ? 'bg-orange-500 text-white' : 'text-slate-500'}`}><Grid3X3 size={16} /></button>
            <button onClick={() => setView('list')} className={`p-2.5 ${view === 'list' ? 'bg-orange-500 text-white' : 'text-slate-500'}`}><List size={16} /></button>
          </div>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {filterOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-white rounded-2xl border border-slate-100 p-6 mb-6 shadow-sm overflow-hidden">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-2">Category</label>
                  <div className="space-y-1.5">
                    <button onClick={() => setFilter('category', '')}
                      className={`w-full text-left text-sm px-3 py-2 rounded-lg ${!filters.category ? 'bg-orange-50 text-orange-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}>
                      All Categories
                    </button>
                    {categories.map(cat => (
                      <button key={cat.id} onClick={() => setFilter('category', cat.slug)}
                        className={`w-full text-left text-sm px-3 py-2 rounded-lg ${filters.category === cat.slug ? 'bg-orange-50 text-orange-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}>
                        {cat.name} ({cat.products_count})
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-2">Price Range</label>
                  <div className="space-y-2">
                    <input type="number" placeholder="Min $" value={filters.min_price}
                      onChange={e => setFilter('min_price', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400" />
                    <input type="number" placeholder="Max $" value={filters.max_price}
                      onChange={e => setFilter('max_price', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400" />
                  </div>
                </div>

                <div className="col-span-2 flex items-end">
                  <button onClick={clearFilters}
                    className="px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg border border-red-200 font-medium">
                    Clear All Filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Products */}
        {loading ? <LoadingSpinner text="Loading products..." /> : (
          <>
            {products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">👟</div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">No products found</h3>
                <p className="text-slate-400">Try adjusting your filters</p>
              </div>
            ) : (
              <div className={view === 'grid'
                ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5'
                : 'space-y-4'
              }>
                {products.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.last_page > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map(page => (
                  <button key={page} onClick={() => setFilters(f => ({ ...f, page }))}
                    className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all ${
                      filters.page === page ? 'bg-orange-500 text-white shadow-lg' : 'bg-white text-slate-700 border border-slate-200 hover:border-orange-300'
                    }`}>{page}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
