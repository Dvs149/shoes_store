import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CreditCard, MapPin, Package, CheckCircle, ArrowLeft } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { placeOrder } from '../../api/orders'
import toast from 'react-hot-toast'

const STEPS = ['Shipping', 'Payment', 'Review']

export default function CheckoutPage() {
  const { cart, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const [address, setAddress] = useState({ full_name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', zip_code: '', country: 'US' })
  const [payment, setPayment] = useState({ method: 'cod' })

  const shipping = total >= 100 ? 0 : 9.99
  const tax = total * 0.08
  const grandTotal = total + shipping + tax

  const handlePlaceOrder = async () => {
    setLoading(true)
    try {
      const items = cart.map(i => ({
        product_id: i.id, quantity: i.quantity, size: i.size, color: i.color,
      }))
      const { data } = await placeOrder({
        items, shipping_address: address,
        payment_method: payment.method,
      })
      setOrderId(data.id)
      clearCart()
      setStep(3)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 3) return (
    <div className="min-h-screen bg-slate-50 pt-20 flex items-center justify-center">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md mx-auto px-4">
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6 }} className="inline-flex w-24 h-24 bg-green-100 rounded-full items-center justify-center mb-6">
          <CheckCircle size={48} className="text-green-500" />
        </motion.div>
        <h1 className="text-3xl font-black text-slate-900 mb-3">Order Placed! 🎉</h1>
        <p className="text-slate-500 mb-8">Your order has been received and is being processed. You'll receive updates shortly.</p>
        <div className="flex gap-3 justify-center">
          <motion.button whileHover={{ scale: 1.05 }} onClick={() => navigate('/orders')}
            className="gradient-orange text-white px-6 py-3 rounded-full font-bold shadow-lg">
            View Orders
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} onClick={() => navigate('/')}
            className="border border-slate-200 text-slate-700 px-6 py-3 rounded-full font-bold">
            Back to Home
          </motion.button>
        </div>
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => step > 0 ? setStep(s => s - 1) : navigate('/cart')} className="text-slate-500 hover:text-orange-500">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-black text-slate-900">Checkout</h1>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                i === step ? 'bg-orange-500 text-white shadow-lg' : i < step ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
              }`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${i < step ? 'bg-green-500 text-white' : 'bg-white/30'}`}>
                  {i < step ? '✓' : i + 1}
                </span>
                {s}
              </div>
              {i < STEPS.length - 1 && <div className={`w-8 h-0.5 mx-1 ${i < step ? 'bg-green-300' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {step === 0 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h2 className="font-black text-slate-900 mb-5 flex items-center gap-2"><MapPin size={18} className="text-orange-500" /> Shipping Address</h2>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['full_name', 'Full Name', 'col-span-1'],
                    ['phone', 'Phone Number', 'col-span-1'],
                    ['address_line1', 'Address Line 1', 'col-span-2'],
                    ['address_line2', 'Address Line 2 (Optional)', 'col-span-2'],
                    ['city', 'City', 'col-span-1'],
                    ['state', 'State', 'col-span-1'],
                    ['zip_code', 'ZIP Code', 'col-span-1'],
                    ['country', 'Country', 'col-span-1'],
                  ].map(([field, label, span]) => (
                    <div key={field} className={span}>
                      <label className="text-xs font-semibold text-slate-500 block mb-1.5 uppercase tracking-wide">{label}</label>
                      <input value={address[field]} onChange={e => setAddress(a => ({ ...a, [field]: e.target.value }))}
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
                    </div>
                  ))}
                </div>
                <motion.button whileHover={{ scale: 1.02 }} onClick={() => {
                  if (!address.full_name || !address.address_line1 || !address.city || !address.state || !address.zip_code || !address.phone) {
                    toast.error('Please fill all required fields'); return
                  }
                  setStep(1)
                }} className="mt-6 w-full gradient-orange text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30">
                  Continue to Payment
                </motion.button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h2 className="font-black text-slate-900 mb-5 flex items-center gap-2"><CreditCard size={18} className="text-orange-500" /> Payment Method</h2>
                <div className="space-y-3">
                  {[
                    { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', emoji: '💰' },
                    { value: 'card', label: 'Credit/Debit Card', desc: 'Secure card payment', emoji: '💳' },
                    { value: 'upi', label: 'UPI / Digital Wallet', desc: 'Pay via UPI or wallets', emoji: '📱' },
                  ].map(({ value, label, desc, emoji }) => (
                    <label key={value} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      payment.method === value ? 'border-orange-500 bg-orange-50' : 'border-slate-200 hover:border-slate-300'
                    }`}>
                      <input type="radio" value={value} checked={payment.method === value}
                        onChange={() => setPayment({ method: value })} className="hidden" />
                      <span className="text-2xl">{emoji}</span>
                      <div className="flex-1">
                        <p className="font-bold text-slate-900 text-sm">{label}</p>
                        <p className="text-xs text-slate-500">{desc}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${payment.method === value ? 'border-orange-500' : 'border-slate-300'}`}>
                        {payment.method === value && <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />}
                      </div>
                    </label>
                  ))}
                </div>
                <motion.button whileHover={{ scale: 1.02 }} onClick={() => setStep(2)}
                  className="mt-6 w-full gradient-orange text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30">
                  Review Order
                </motion.button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h2 className="font-black text-slate-900 mb-5 flex items-center gap-2"><Package size={18} className="text-orange-500" /> Review Order</h2>
                <div className="mb-5 p-4 bg-slate-50 rounded-xl">
                  <h3 className="font-bold text-slate-700 text-sm mb-2">Shipping to:</h3>
                  <p className="text-sm text-slate-600">{address.full_name} · {address.phone}</p>
                  <p className="text-sm text-slate-600">{address.address_line1}, {address.city}, {address.state} {address.zip_code}</p>
                </div>
                <div className="space-y-3 mb-5">
                  {cart.map(item => (
                    <div key={item.cartKey} className="flex items-center gap-3">
                      <img src={item.featured_image} alt={item.name} className="w-12 h-12 rounded-xl object-cover bg-slate-50" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">Size: {item.size} · Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold text-slate-900">${((item.sale_price ?? item.price) * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <motion.button whileHover={{ scale: 1.02 }} onClick={handlePlaceOrder} disabled={loading}
                  className="w-full gradient-orange text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30 disabled:opacity-70">
                  {loading ? 'Placing Order...' : `Place Order · $${grandTotal.toFixed(2)}`}
                </motion.button>
              </motion.div>
            )}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 sticky top-24">
              <h3 className="font-black text-slate-900 mb-4 text-base">Order Summary</h3>
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm text-slate-600"><span>Subtotal</span><span className="font-semibold">${total.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm text-slate-600"><span>Shipping</span><span className="font-semibold">{shipping === 0 ? <span className="text-green-500">FREE</span> : `$${shipping.toFixed(2)}`}</span></div>
                <div className="flex justify-between text-sm text-slate-600"><span>Tax (8%)</span><span className="font-semibold">${tax.toFixed(2)}</span></div>
                <div className="border-t pt-3 flex justify-between font-black text-slate-900"><span>Total</span><span className="text-orange-500">${grandTotal.toFixed(2)}</span></div>
              </div>
              <div className="space-y-2 mt-4">
                {cart.slice(0, 3).map(item => (
                  <div key={item.cartKey} className="flex items-center gap-2">
                    <img src={item.featured_image} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-50" />
                    <span className="text-xs text-slate-600 flex-1 truncate">{item.name}</span>
                    <span className="text-xs font-bold text-slate-900">×{item.quantity}</span>
                  </div>
                ))}
                {cart.length > 3 && <p className="text-xs text-slate-400 text-center">+{cart.length - 3} more items</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
