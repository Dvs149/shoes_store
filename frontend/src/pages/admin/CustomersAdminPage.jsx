import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Eye, Trash2, X, Users, Mail, Phone, ShoppingCart, Heart, ChevronLeft, ChevronRight, ShieldOff, ShieldCheck } from 'lucide-react'
import { adminGetCustomers, adminGetCustomer, adminToggleCustomerStatus, adminDeleteCustomer } from '../../api/customers'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function CustomersAdminPage() {
  const [customers, setCustomers] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [viewCustomer, setViewCustomer] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    adminGetCustomers({ search, page }).then(r => {
      setCustomers(r.data.data); setPagination(r.data)
    }).finally(() => setLoading(false))
  }, [search, page])

  useEffect(() => { load() }, [load])

  const handleView = async customer => {
    const { data } = await adminGetCustomer(customer.id)
    setViewCustomer(data)
  }

  const handleToggleStatus = async customer => {
    const { data } = await adminToggleCustomerStatus(customer.id)
    toast.success(data.is_active ? 'Customer activated' : 'Customer deactivated')
    setViewCustomer(prev => prev ? { ...prev, is_active: data.is_active } : prev)
    setCustomers(prev => prev.map(c => c.id === data.id ? { ...c, is_active: data.is_active } : c))
  }

  const handleDelete = async id => {
    if (!confirm('Delete this customer?')) return
    await adminDeleteCustomer(id)
    toast.success('Customer deleted')
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Customers</h2>
          <p className="text-sm text-slate-500">{pagination.total || 0} registered customers</p>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm max-w-sm">
        <Search size={15} className="text-slate-400" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search by name or email..."
          className="flex-1 text-sm outline-none bg-transparent" />
      </div>

      {loading ? <LoadingSpinner text="Loading customers..." /> : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Customer', 'Email', 'Phone', 'Orders', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {customers.length === 0 && <tr><td colSpan={6} className="text-center py-16 text-slate-400">No customers found</td></tr>}
                {customers.map(customer => (
                  <tr key={customer.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                          {customer.name.charAt(0)}
                        </div>
                        <span className="text-sm font-bold text-slate-900">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{customer.email}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{customer.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="bg-orange-50 text-orange-600 text-xs font-bold px-2.5 py-1 rounded-full">{customer.orders_count}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${customer.is_active !== false ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                        {customer.is_active !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(customer.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleView(customer)} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg"><Eye size={14} /></button>
                        <button onClick={() => handleToggleStatus(customer)} title={customer.is_active !== false ? 'Deactivate' : 'Activate'}
                          className={`p-1.5 rounded-lg ${customer.is_active !== false ? 'text-slate-400 hover:text-amber-500 hover:bg-amber-50' : 'text-slate-400 hover:text-green-500 hover:bg-green-50'}`}>
                          {customer.is_active !== false ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                        </button>
                        <button onClick={() => handleDelete(customer.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.last_page > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <p className="text-xs text-slate-500">Page {page} of {pagination.last_page}</p>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-orange-50"><ChevronLeft size={14} /></button>
                <button disabled={page === pagination.last_page} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-orange-50"><ChevronRight size={14} /></button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* View Customer Modal */}
      <AnimatePresence>
        {viewCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setViewCustomer(null)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto z-10 p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-black text-slate-900 text-lg">Customer Details</h3>
                <button onClick={() => setViewCustomer(null)}><X size={20} className="text-slate-400" /></button>
              </div>
              <div className="flex items-center gap-4 mb-5 p-4 bg-slate-50 rounded-xl">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-black text-2xl shrink-0">
                  {viewCustomer.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-black text-slate-900 text-lg">{viewCustomer.name}</h4>
                  <p className="text-slate-500 text-sm flex items-center gap-1"><Mail size={12} />{viewCustomer.email}</p>
                  {viewCustomer.phone && <p className="text-slate-500 text-sm flex items-center gap-1"><Phone size={12} />{viewCustomer.phone}</p>}
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${viewCustomer.is_active !== false ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                    {viewCustomer.is_active !== false ? 'Active' : 'Inactive'}
                  </span>
                  <button onClick={() => handleToggleStatus(viewCustomer)}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                      viewCustomer.is_active !== false
                        ? 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                        : 'bg-green-50 text-green-600 hover:bg-green-100'
                    }`}>
                    {viewCustomer.is_active !== false ? <><ShieldOff size={13} /> Deactivate</> : <><ShieldCheck size={13} /> Activate</>}
                  </button>
                </div>
              </div>
              <div className="mb-4">
                <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2"><ShoppingCart size={16} className="text-orange-500" />Order History</h4>
                {viewCustomer.orders?.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">No orders yet</p>
                ) : (
                  <div className="space-y-2">
                    {viewCustomer.orders?.map(order => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{order.order_number}</p>
                          <p className="text-xs text-slate-400 capitalize">{order.status}</p>
                        </div>
                        <p className="font-black text-orange-500">${parseFloat(order.total).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Wishlist */}
              <div>
                <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <Heart size={16} className="text-red-500 fill-red-500" />
                  Wishlist
                  {viewCustomer.wishlist?.length > 0 && (
                    <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">{viewCustomer.wishlist.length}</span>
                  )}
                </h4>
                {!viewCustomer.wishlist?.length ? (
                  <p className="text-sm text-slate-400 text-center py-6">No wishlisted items</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {viewCustomer.wishlist.map(product => (
                      <div key={product.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl">
                        <img src={product.featured_image} alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-200 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{product.name}</p>
                          <p className="text-xs text-orange-500 font-semibold">${parseFloat(product.sale_price ?? product.price).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
