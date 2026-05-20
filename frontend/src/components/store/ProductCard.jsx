import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingCart, Heart, Star, Eye } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import toast from 'react-hot-toast'

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const navigate = useNavigate()
  const [imgError, setImgError] = useState(false)
  const liked = isWishlisted(product.id)

  const price = parseFloat(product.sale_price ?? product.price)
  const hasDiscount = product.sale_price && parseFloat(product.sale_price) < parseFloat(product.price)

  const handleAddToCart = e => {
    e.preventDefault()
    if (!user) { toast.error('Please login to add to cart'); navigate('/login'); return }
    const size = product.sizes?.[0] || 'One Size'
    const color = product.colors?.[0] || '#000000'
    addToCart(product, size, color)
    toast.success('Added to cart!', { icon: '🛒' })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative bg-white rounded-2xl overflow-hidden card-hover shadow-sm border border-slate-100"
    >
      <Link to={`/products/${product.id}`}>
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 aspect-square">
          {!imgError ? (
            <img src={product.featured_image} alt={product.name} onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">👟</div>
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {hasDiscount && (
              <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                -{Math.round((1 - product.sale_price / product.price) * 100)}%
              </span>
            )}
            {product.is_featured && (
              <span className="bg-slate-900 text-white text-xs font-bold px-2 py-1 rounded-full">Featured</span>
            )}
          </div>

          {/* Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
            <motion.button whileTap={{ scale: 0.9 }} onClick={e => {
                e.preventDefault()
                toggleWishlist(product)
                toast(liked ? 'Removed from wishlist' : 'Added to wishlist!', { icon: liked ? '💔' : '❤️' })
              }}
              className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-colors ${liked ? 'bg-red-500 text-white' : 'bg-white text-slate-600'}`}>
              <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
            </motion.button>
            <Link to={`/products/${product.id}`}>
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-lg text-slate-600 hover:bg-orange-500 hover:text-white transition-colors">
                <Eye size={16} />
              </div>
            </Link>
          </div>

          {/* Add to Cart */}
          <motion.button onClick={handleAddToCart}
            className="absolute bottom-0 left-0 right-0 bg-orange-500 text-white py-2.5 text-sm font-semibold flex items-center justify-center gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <ShoppingCart size={15} /> Add to Cart
          </motion.button>
        </div>
      </Link>

      <div className="p-4">
        <p className="text-xs text-orange-500 font-semibold uppercase tracking-wide mb-1">{product.brand}</p>
        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-slate-900 text-sm leading-tight hover:text-orange-500 transition-colors line-clamp-2">{product.name}</h3>
        </Link>

        <div className="flex items-center gap-1 mt-2 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={12} className={i < Math.floor(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'} />
          ))}
          <span className="text-xs text-slate-400 ml-1">({product.reviews_count})</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">${price.toFixed(2)}</span>
            {hasDiscount && <span className="text-xs text-slate-400 line-through">${parseFloat(product.price).toFixed(2)}</span>}
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${product.stock > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
            {product.stock > 0 ? 'In Stock' : 'Out'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
