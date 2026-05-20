import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, ChevronRight, Clock, RotateCcw } from 'lucide-react'
import { getMyOrders } from '../../api/orders'
import { useCart } from '../../context/CartContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    getMyOrders().then(r => setOrders(r.data)).finally(() => setLoading(false))
  }, [])

  const handleReorder = (e, order) => {
    e.preventDefault()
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

  if (loading) return <div className="pt-20"><LoadingSpinner text="Loading orders..." /></div>

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Package size={24} className="text-orange-500" />
          <h1 className="text-2xl font-black text-slate-900">My Orders</h1>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-7xl mb-4">📦</div>
            <h2 className="text-xl font-bold text-slate-700 mb-3">No orders yet</h2>
            <p className="text-slate-400 mb-6">Your order history will appear here</p>
            <Link to="/products" className="gradient-orange text-white px-6 py-3 rounded-full font-bold inline-block shadow-lg">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div key={order.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/orders/${order.id}`}
                  className="block bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md hover:border-orange-100 transition-all group">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="font-black text-slate-900 text-base">{order.order_number}</p>
                      <p className="text-slate-400 text-xs mt-0.5 flex items-center gap-1">
                        <Clock size={12} /> {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${statusColors[order.status]}`}>{order.status}</span>
                      <ChevronRight size={16} className="text-slate-300 group-hover:text-orange-500 transition-colors" />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    {order.items?.slice(0, 3).map(item => (
                      <div key={item.id} className="relative">
                        <img src={item.product_image} alt={item.product_name}
                          className="w-14 h-14 rounded-xl object-cover bg-slate-50" />
                        {item.quantity > 1 && (
                          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                            {item.quantity}
                          </span>
                        )}
                      </div>
                    ))}
                    {order.items?.length > 3 && (
                      <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-bold">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}</span>
                    <div className="flex items-center gap-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={e => handleReorder(e, order)}
                        className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border-2 border-orange-200 text-orange-500 hover:bg-orange-50 transition-colors">
                        <RotateCcw size={12} /> Reorder
                      </motion.button>
                      <span className="font-black text-orange-500 text-lg">${parseFloat(order.total).toFixed(2)}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
