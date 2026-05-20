import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag, Tag } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, total, count } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const shipping = total >= 100 ? 0 : 9.99
  const tax = total * 0.08
  const grandTotal = total + shipping + tax

  if (cart.length === 0) return (
    <div className="min-h-screen bg-slate-50 pt-20 flex items-center justify-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Your cart is empty</h2>
        <p className="text-slate-500 mb-8">Add some amazing shoes to get started!</p>
        <Link to="/products">
          <motion.button whileHover={{ scale: 1.05 }}
            className="gradient-orange text-white px-8 py-3 rounded-full font-bold shadow-lg">
            Start Shopping
          </motion.button>
        </Link>
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-orange-500">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-black text-slate-900">Shopping Cart</h1>
          <span className="bg-orange-100 text-orange-600 text-sm font-bold px-2.5 py-0.5 rounded-full">{count}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.map(item => (
                <motion.div key={item.cartKey}
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20, height: 0 }}
                  className="bg-white rounded-2xl p-4 flex gap-4 shadow-sm border border-slate-100">
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0">
                    <img src={item.featured_image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <p className="text-xs text-orange-500 font-semibold">{item.brand}</p>
                        <h3 className="font-bold text-slate-900 text-sm leading-tight">{item.name}</h3>
                      </div>
                      <button onClick={() => removeFromCart(item.cartKey)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-1">
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="flex gap-2 mb-3">
                      {item.size && <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">Size: {item.size}</span>}
                      {item.color && <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full inline-block" style={{ background: item.color }} /> Color
                      </span>}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center bg-slate-100 rounded-lg overflow-hidden">
                        <button onClick={() => updateQuantity(item.cartKey, item.quantity - 1)} className="p-1.5 hover:bg-slate-200"><Minus size={12} /></button>
                        <span className="px-3 text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.cartKey, item.quantity + 1)} className="p-1.5 hover:bg-slate-200"><Plus size={12} /></button>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-slate-900">${((item.sale_price ?? item.price) * item.quantity).toFixed(2)}</p>
                        <p className="text-xs text-slate-400">${parseFloat(item.sale_price ?? item.price).toFixed(2)} each</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 sticky top-24">
              <h2 className="font-black text-slate-900 text-lg mb-5 flex items-center gap-2">
                <ShoppingBag size={18} className="text-orange-500" /> Order Summary
              </h2>

              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Subtotal ({count} items)</span>
                  <span className="font-semibold">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Shipping</span>
                  <span className="font-semibold">{shipping === 0 ? <span className="text-green-500">FREE</span> : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Tax (8%)</span>
                  <span className="font-semibold">${tax.toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-100 pt-3 flex justify-between font-black text-slate-900 text-lg">
                  <span>Total</span>
                  <span className="text-orange-500">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {total < 100 && (
                <div className="bg-blue-50 text-blue-700 text-xs p-3 rounded-xl mb-4 text-center">
                  Add ${(100 - total).toFixed(2)} more for free shipping!
                </div>
              )}

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => user ? navigate('/checkout') : navigate('/login')}
                className="w-full gradient-orange text-white py-3.5 rounded-xl font-bold text-base shadow-lg shadow-orange-500/30 mb-3">
                {user ? 'Proceed to Checkout' : 'Login to Checkout'}
              </motion.button>

              <Link to="/products" className="block text-center text-sm text-slate-500 hover:text-orange-500 transition-colors">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
