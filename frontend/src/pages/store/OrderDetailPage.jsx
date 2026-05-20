import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Package, MapPin, CreditCard, Clock, CheckCircle, Truck, XCircle, RotateCcw, AlertTriangle, ShoppingCart } from 'lucide-react'
import { getOrder, cancelOrder } from '../../api/orders'
import { useCart } from '../../context/CartContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const STATUS_STEPS = ['pending', 'processing', 'shipped', 'delivered']

const statusMeta = {
  pending:    { color: 'bg-yellow-100 text-yellow-700',  icon: Clock,        label: 'Pending' },
  processing: { color: 'bg-blue-100 text-blue-700',      icon: RotateCcw,    label: 'Processing' },
  shipped:    { color: 'bg-purple-100 text-purple-700',  icon: Truck,        label: 'Shipped' },
  delivered:  { color: 'bg-green-100 text-green-700',    icon: CheckCircle,  label: 'Delivered' },
  cancelled:  { color: 'bg-red-100 text-red-500',        icon: XCircle,      label: 'Cancelled' },
}

export default function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    getOrder(id)
      .then(r => setOrder(r.data))
      .catch(() => setError('Order not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="pt-20"><LoadingSpinner text="Loading order..." /></div>
  if (error) return (
    <div className="pt-20 min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">📦</div>
        <p className="text-slate-600 mb-4">{error}</p>
        <Link to="/orders" className="text-orange-500 font-semibold hover:underline">Back to Orders</Link>
      </div>
    </div>
  )

  const meta = statusMeta[order.status] || statusMeta.pending
  const StatusIcon = meta.icon
  const currentStep = STATUS_STEPS.indexOf(order.status)
  const isCancelled = order.status === 'cancelled'
  const canCancel = ['pending', 'processing'].includes(order.status)

  const handleReorder = () => {
    order.items.forEach(item => {
      addToCart(
        { id: item.product_id, name: item.product_name, featured_image: item.product_image, price: item.price, sale_price: null },
        item.size,
        item.color,
        item.quantity
      )
    })
    toast.success('Items added to cart!')
    navigate('/cart')
  }

  const handleCancel = async () => {
    setCancelling(true)
    try {
      const res = await cancelOrder(order.id)
      setOrder(res.data)
      setShowConfirm(false)
      toast.success('Order cancelled. Stock has been restored.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Back */}
        <button onClick={() => navigate('/orders')}
          className="flex items-center gap-2 text-slate-500 hover:text-orange-500 mb-6 text-sm font-medium transition-colors">
          <ArrowLeft size={16} /> Back to Orders
        </button>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-5">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
                <Package size={20} className="text-orange-500" />
              </div>
              <div>
                <p className="font-black text-slate-900 text-lg">{order.order_number}</p>
                <p className="text-slate-400 text-xs mt-0.5">
                  Placed on {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={handleReorder}
                className="flex items-center gap-1.5 text-sm font-semibold px-4 py-1.5 rounded-full border-2 border-orange-200 text-orange-500 hover:bg-orange-50 transition-colors">
                <ShoppingCart size={14} /> Reorder
              </motion.button>
              {canCancel && (
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setShowConfirm(true)}
                  className="flex items-center gap-1.5 text-sm font-semibold px-4 py-1.5 rounded-full border-2 border-red-200 text-red-500 hover:bg-red-50 transition-colors">
                  <XCircle size={14} /> Cancel Order
                </motion.button>
              )}
              <span className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full capitalize ${meta.color}`}>
                <StatusIcon size={14} /> {meta.label}
              </span>
            </div>
          </div>

          {/* Progress tracker */}
          {!isCancelled && (
            <div className="mt-6">
              <div className="flex items-center justify-between relative">
                <div className="absolute left-0 right-0 top-4 h-1 bg-slate-100 -z-0" />
                <div
                  className="absolute left-0 top-4 h-1 bg-orange-400 transition-all duration-700 -z-0"
                  style={{ width: currentStep === -1 ? '0%' : `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%` }}
                />
                {STATUS_STEPS.map((step, i) => {
                  const done = i <= currentStep
                  return (
                    <div key={step} className="flex flex-col items-center gap-1.5 z-10">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${done ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white border-slate-200 text-slate-400'}`}>
                        {done ? <CheckCircle size={14} /> : i + 1}
                      </div>
                      <span className={`text-xs font-semibold capitalize hidden sm:block ${done ? 'text-orange-500' : 'text-slate-400'}`}>{step}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </motion.div>

        {/* Items */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-5 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-50">
            <h3 className="font-bold text-slate-900 text-sm">Order Items ({order.items?.length})</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {order.items?.map(item => (
              <div key={item.id} className="flex items-center gap-4 px-6 py-4">
                <img src={item.product_image} alt={item.product_name}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-50 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 text-sm truncate">{item.product_name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    {item.size && <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">Size {item.size}</span>}
                    {item.color && (
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <span className="w-3 h-3 rounded-full inline-block border border-slate-200" style={{ backgroundColor: item.color }} />
                        {item.color}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">Qty: {item.quantity}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-black text-slate-900">${parseFloat(item.total).toFixed(2)}</p>
                  <p className="text-xs text-slate-400">${parseFloat(item.price).toFixed(2)} each</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
          {/* Shipping address */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={16} className="text-orange-500" />
              <h3 className="font-bold text-slate-900 text-sm">Shipping Address</h3>
            </div>
            {order.shipping_address && (
              <div className="text-sm text-slate-600 space-y-0.5">
                <p className="font-semibold text-slate-800">{order.shipping_address.full_name}</p>
                <p>{order.shipping_address.phone}</p>
                <p>{order.shipping_address.address_line1}</p>
                {order.shipping_address.address_line2 && <p>{order.shipping_address.address_line2}</p>}
                <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip_code}</p>
                <p>{order.shipping_address.country}</p>
              </div>
            )}
          </motion.div>

          {/* Payment */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard size={16} className="text-orange-500" />
              <h3 className="font-bold text-slate-900 text-sm">Payment</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Method</span>
                <span className="font-semibold text-slate-800 uppercase">{order.payment_method}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Status</span>
                <span className={`font-semibold capitalize ${order.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                  {order.payment_status}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Price breakdown */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm mb-4">Price Breakdown</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal ({order.items?.length} item{order.items?.length !== 1 ? 's' : ''})</span>
              <span className="font-semibold">${parseFloat(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Shipping</span>
              <span className={`font-semibold ${parseFloat(order.shipping) === 0 ? 'text-green-600' : ''}`}>
                {parseFloat(order.shipping) === 0 ? 'FREE' : `$${parseFloat(order.shipping).toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Tax (8%)</span>
              <span className="font-semibold">${parseFloat(order.tax).toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
              <span className="font-black text-slate-900">Total</span>
              <span className="font-black text-orange-500 text-xl">${parseFloat(order.total).toFixed(2)}</span>
            </div>
          </div>
        </motion.div>

      </div>

      {/* Cancel confirmation modal */}
      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowConfirm(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm z-10">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle size={26} className="text-red-500" />
                </div>
                <h3 className="font-black text-slate-900 text-lg mb-2">Cancel this order?</h3>
                <p className="text-slate-500 text-sm mb-6">
                  This will cancel <span className="font-semibold text-slate-700">{order.order_number}</span> and restore stock. This cannot be undone.
                </p>
                <div className="flex gap-3 w-full">
                  <button onClick={() => setShowConfirm(false)}
                    className="flex-1 border border-slate-200 text-slate-700 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors">
                    Keep Order
                  </button>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={handleCancel} disabled={cancelling}
                    className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-red-200 disabled:opacity-60">
                    {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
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
