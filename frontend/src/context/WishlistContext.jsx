import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from './AuthContext'

const WishlistContext = createContext()

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [wishlist, setWishlist] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)

  // Load from backend when user logs in
  useEffect(() => {
    if (user) {
      api.get('/wishlist').then(r => { setWishlist(r.data); setLoaded(true) }).catch(() => setLoaded(true))
    } else {
      setWishlist([])
      setLoaded(true)
    }
  }, [user])

  const isWishlisted = id => wishlist.some(p => p.id === id)

  const toggleWishlist = async (product) => {
    if (!user) return false
    // Optimistic update
    const already = isWishlisted(product.id)
    setWishlist(prev => already ? prev.filter(p => p.id !== product.id) : [...prev, product])
    try {
      await api.post(`/wishlist/${product.id}`)
    } catch {
      // Revert on failure
      setWishlist(prev => already ? [...prev, product] : prev.filter(p => p.id !== product.id))
    }
    return !already
  }

  const clearWishlist = () => setWishlist([])

  return (
    <WishlistContext.Provider value={{ wishlist, isWishlisted, toggleWishlist, clearWishlist, loaded, wishlistOpen, setWishlistOpen }}>
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => useContext(WishlistContext)
