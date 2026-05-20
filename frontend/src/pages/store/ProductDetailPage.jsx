import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Heart, Star, ArrowLeft, Truck, RotateCcw, Shield, Share2, Minus, Plus } from 'lucide-react'
import { getProduct } from '../../api/products'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [tab, setTab] = useState('description')

  useEffect(() => {
    getProduct(id).then(r => {
      setProduct(r.data)
      setSelectedSize(r.data.sizes?.[0] || null)
      setSelectedColor(r.data.colors?.[0] || null)
    }).finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    if (!user) { toast.error('Please login to add to cart'); navigate('/login'); return }
    if (!selectedSize) { toast.error('Please select a size'); return }
    addToCart(product, selectedSize, selectedColor, quantity)
    toast.success('Added to cart!', { icon: '🛒' })
  }

  const handleBuyNow = () => {
    if (!user) { navigate('/login'); return }
    if (!selectedSize) { toast.error('Please select a size'); return }
    addToCart(product, selectedSize, selectedColor, quantity)
    navigate('/checkout')
  }

  if (loading) return <div className="pt-20"><LoadingSpinner text="Loading product..." /></div>
  if (!product) return <div className="pt-20 text-center py-20 text-slate-500">Product not found</div>

  const images = [product.featured_image, ...(product.images?.map(i => i.image) || [])].filter(Boolean)
  const displayedImage = (selectedColor && product.color_images?.[selectedColor]) || images[activeImage ?? 0]
  const price = parseFloat(product.sale_price ?? product.price)
  const hasDiscount = product.sale_price && parseFloat(product.sale_price) < parseFloat(product.price)

  return (
    <div className="min-h-screen bg-white pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-orange-500 mb-8 text-sm font-medium transition-colors">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Images */}
          <div>
            <div className="relative aspect-square bg-slate-50 rounded-3xl overflow-hidden mb-4 shadow-sm">
              <AnimatePresence mode="wait">
                <motion.img key={displayedImage} src={displayedImage} alt={product.name}
                  initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className="w-full h-full object-cover" />
              </AnimatePresence>
              {hasDiscount && (
                <div className="absolute top-4 left-4 bg-orange-500 text-white font-bold text-sm px-3 py-1 rounded-full">
                  -{Math.round((1 - product.sale_price / product.price) * 100)}% OFF
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                {images.map((img, i) => (
                  <button key={i} onClick={() => { setActiveImage(i); setSelectedColor(c => c && product.color_images?.[c] ? null : c) }}
                    className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${i === activeImage && !product.color_images?.[selectedColor] ? 'border-orange-500' : 'border-slate-100'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-orange-50 text-orange-600 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">{product.brand}</span>
              <span className="bg-slate-100 text-slate-600 text-xs px-3 py-1 rounded-full">{product.category?.name}</span>
            </div>

            <h1 className="text-3xl font-black text-slate-900 mb-3">{product.name}</h1>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className={i < Math.floor(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'} />
                ))}
              </div>
              <span className="font-bold text-slate-900">{product.rating}</span>
              <span className="text-slate-400 text-sm">({product.reviews_count} reviews)</span>
            </div>

            <div className="flex items-center gap-3 mb-6 p-4 bg-slate-50 rounded-2xl">
              <span className="text-4xl font-black text-slate-900">${price.toFixed(2)}</span>
              {hasDiscount && <span className="text-xl text-slate-400 line-through">${parseFloat(product.price).toFixed(2)}</span>}
              {hasDiscount && (
                <span className="bg-green-100 text-green-700 text-sm font-bold px-2 py-0.5 rounded-full">
                  Save ${(parseFloat(product.price) - parseFloat(product.sale_price)).toFixed(2)}
                </span>
              )}
            </div>

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-slate-900">Size: <span className="text-orange-500">{selectedSize}</span></label>
                  <button className="text-xs text-orange-500 underline">Size Guide</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button key={size} onClick={() => setSelectedSize(size)}
                      className={`w-12 h-12 rounded-xl text-sm font-semibold border-2 transition-all ${
                        selectedSize === size ? 'border-orange-500 bg-orange-500 text-white shadow-lg' : 'border-slate-200 text-slate-700 hover:border-orange-300'
                      }`}>{size}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mb-6">
                <label className="text-sm font-bold text-slate-900 block mb-2">
                  Color: <span className="font-normal text-slate-500 text-xs ml-1">{selectedColor}</span>
                </label>
                <div className="flex gap-3">
                  {product.colors.map((color, i) => (
                    <motion.button key={color} whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.95 }}
                      onClick={() => { setSelectedColor(color); setActiveImage(null) }}
                      style={{ backgroundColor: color }}
                      className={`relative w-9 h-9 rounded-full shadow-md transition-all ${
                        selectedColor === color
                          ? 'ring-2 ring-orange-500 ring-offset-2'
                          : 'ring-1 ring-slate-200 hover:ring-slate-400'
                      }`}>
                      {selectedColor === color && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="w-2 h-2 rounded-full bg-white shadow-sm" />
                        </span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <label className="text-sm font-bold text-slate-900">Quantity:</label>
              <div className="flex items-center bg-slate-100 rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-2.5 hover:bg-slate-200 transition-colors"><Minus size={14} /></button>
                <span className="px-4 font-bold text-slate-900">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="p-2.5 hover:bg-slate-200 transition-colors"><Plus size={14} /></button>
              </div>
              <span className={`text-sm font-medium ${product.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            {/* CTAs */}
            <div className="flex gap-3 mb-6">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 border-2 border-orange-500 text-orange-500 py-3.5 rounded-xl font-bold hover:bg-orange-50 transition-colors disabled:opacity-50">
                <ShoppingCart size={18} /> Add to Cart
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="flex-1 gradient-orange text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30 disabled:opacity-50">
                Buy Now
              </motion.button>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                onClick={() => {
                  toggleWishlist(product)
                  toast(isWishlisted(product.id) ? 'Removed from wishlist' : 'Added to wishlist!', { icon: isWishlisted(product.id) ? '💔' : '❤️' })
                }}
                className={`p-3.5 rounded-xl border-2 transition-colors ${isWishlisted(product.id) ? 'border-red-400 text-red-500 bg-red-50' : 'border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-400'}`}>
                <Heart size={18} fill={isWishlisted(product.id) ? 'currentColor' : 'none'} />
              </motion.button>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, text: 'Free Shipping $100+' },
                { icon: RotateCcw, text: '30-Day Returns' },
                { icon: Shield, text: 'Secure Payment' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex flex-col items-center gap-1.5 p-3 bg-slate-50 rounded-xl text-center">
                  <Icon size={18} className="text-orange-500" />
                  <span className="text-xs text-slate-600 font-medium leading-tight">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 mb-8">
          <div className="flex gap-6">
            {['description', 'features', 'reviews'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`pb-3 text-sm font-semibold capitalize border-b-2 transition-colors ${
                  tab === t ? 'border-orange-500 text-orange-500' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}>{t}</button>
            ))}
          </div>
        </div>

        {tab === 'description' && (
          <div className="max-w-3xl">
            <p className="text-slate-600 leading-relaxed">{product.description || 'Premium quality shoes designed for comfort and performance.'}</p>
          </div>
        )}
        {tab === 'reviews' && (
          <div className="text-center py-12 text-slate-500">Reviews coming soon</div>
        )}
      </div>
    </div>
  )
}
