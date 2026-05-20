import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Eye, Pencil, X, ShoppingCart, ChevronLeft, ChevronRight, Filter } from 'lucide-react'
import { adminGetOrders, adminGetOrder, adminUpdateOrder } from '../../api/orders'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const STATUS_COLORS = { pending: 'bg-yellow-100 text-yellow-700', processing: 'bg-blue-100 text-blue-700', shipped: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' }
const PAYMENT_COLORS = { pending: 'bg-yellow-50 text-yellow-600', paid: 'bg-green-50 text-green-600', failed: 'bg-red-50 text-red-600', refunded: 'bg-purple-50 text-purple-600' }

export default function OrdersAdminPage() {
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [viewOrder, setViewOrder] = useState(null)
  const [editOrder, setEditOrder] = useState(null)
  const [editStatus, setEditStatus] = useState('')
  const [editPaymentStatus, setEditPaymentStatus] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    adminGetOrders({ search, status: statusFilter, page }).then(r => {
      setOrders(r.data.data); setPagination(r.data)
    }).finally(() => setLoading(false))
  }, [search, statusFilter, page])

  useEffect(() => { load() }, [load])

  const handleView = async order => {
    const { data } = await adminGetOrder(order.id)
    setViewOrder(data)
  }

  const openEdit = order => {
    setEditOrder(order)
    setEditStatus(order.status)
    setEditPaymentStatus(order.payment_status)
  }

  const handleUpdate = async () => {
    setSaving(true)
    try {
      await adminUpdateOrder(editOrder.id, { status: editStatus, payment_status: editPaymentStatus })
      toast.success('Order updated!')
      setEditOrder(null); load()
    } catch { toast.error('Failed to update') } finally { setSaving(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Orders</h2>
          <p className="text-sm text-slate-500">{pagination.total || 0} total orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm flex-1 min-w-48">
          <Search size={15} className="text-slate-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search order #, customer..."
            className="flex-1 text-sm outline-none bg-transparent" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none shadow-sm">
          <option value="">All Statuses</option>
          {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
            <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? <LoadingSpinner text="Loading orders..." /> : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Order', 'Customer', 'Items', 'Total', 'Status', 'Payment', 'Date', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {orders.length === 0 && <tr><td colSpan={8} className="text-center py-16 text-slate-400">No orders found</td></tr>}
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-slate-900">{order.order_number}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-slate-900">{order.user?.name}</p>
                      <p className="text-xs text-slate-400">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{order.items?.length || 0}</td>
                    <td className="px-4 py-3 text-sm font-black text-slate-900">${parseFloat(order.total).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${PAYMENT_COLORS[order.payment_status]}`}>{order.payment_status}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleView(order)} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg"><Eye size={14} /></button>
                        <button onClick={() => openEdit(order)} className="p-1.5 text-slate-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg"><Pencil size={14} /></button>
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

      {/* View Order Modal */}
      <AnimatePresence>
        {viewOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setViewOrder(null)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto z-10 p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-black text-slate-900 text-lg">{viewOrder.order_number}</h3>
                <button onClick={() => setViewOrder(null)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl text-sm">
                  <div><span className="text-slate-500">Customer:</span> <span className="font-semibold">{viewOrder.user?.name}</span></div>
                  <div><span className="text-slate-500">Status:</span> <span className={`font-bold capitalize ml-1 ${STATUS_COLORS[viewOrder.status]?.split(' ')[1]}`}>{viewOrder.status}</span></div>
                  <div><span className="text-slate-500">Payment:</span> <span className="font-semibold ml-1 capitalize">{viewOrder.payment_status}</span></div>
                  <div><span className="text-slate-500">Method:</span> <span className="font-semibold uppercase">{viewOrder.payment_method}</span></div>
                </div>
                {viewOrder.shipping_address && (
                  <div className="p-4 bg-slate-50 rounded-xl text-sm">
                    <p className="font-bold text-slate-700 mb-1">Ship to:</p>
                    <p className="text-slate-600">{viewOrder.shipping_address.full_name} · {viewOrder.shipping_address.phone}</p>
                    <p className="text-slate-600">{viewOrder.shipping_address.address_line1}, {viewOrder.shipping_address.city}, {viewOrder.shipping_address.state}</p>
                  </div>
                )}
                <div className="space-y-2">
                  {viewOrder.items?.map(item => (
                    <div key={item.id} className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl">
                      <img src={item.product_image} alt="" className="w-12 h-12 rounded-xl object-cover bg-slate-50" />
                      <div className="flex-1"><p className="text-sm font-bold text-slate-900">{item.product_name}</p><p className="text-xs text-slate-400">Size: {item.size} · Qty: {item.quantity}</p></div>
                      <p className="font-black text-slate-900">${parseFloat(item.total).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-3 space-y-1 text-sm">
                  {[['Subtotal', viewOrder.subtotal], ['Shipping', viewOrder.shipping], ['Tax', viewOrder.tax]].map(([l, v]) => (
                    <div key={l} className="flex justify-between text-slate-600"><span>{l}</span><span>${parseFloat(v).toFixed(2)}</span></div>
                  ))}
                  <div className="flex justify-between font-black text-slate-900 text-base pt-1 border-t"><span>Total</span><span className="text-orange-500">${parseFloat(viewOrder.total).toFixed(2)}</span></div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Status Modal */}
      <AnimatePresence>
        {editOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditOrder(null)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md z-10 p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-black text-slate-900">Update Order</h3>
                <button onClick={() => setEditOrder(null)}><X size={20} className="text-slate-400" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block">Order Status</label>
                  <select value={editStatus} onChange={e => setEditStatus(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400">
                    {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block">Payment Status</label>
                  <select value={editPaymentStatus} onChange={e => setEditPaymentStatus(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400">
                    {['pending', 'paid', 'failed', 'refunded'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setEditOrder(null)} className="flex-1 border border-slate-200 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                  <motion.button whileHover={{ scale: 1.02 }} onClick={handleUpdate} disabled={saving}
                    className="flex-1 gradient-orange text-white py-3 rounded-xl font-bold text-sm shadow-lg disabled:opacity-70">
                    {saving ? 'Saving...' : 'Update'}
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
