import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, User, Menu, X, Search, Heart, LogOut, Settings, Package, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { logout } from '../../api/auth'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, clearAuth } = useAuth()
  const { count } = useCart()
  const { wishlist, isWishlisted, toggleWishlist, wishlistOpen, setWishlistOpen } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close wishlist drawer on route change
  useEffect(() => { setWishlistOpen(false); setDropdownOpen(false) }, [location.pathname])

  const handleLogout = async () => {
    try { await logout() } catch {}
    clearAuth()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const handleSearch = e => {
    e.preventDefault()
    if (search.trim()) { navigate(`/products?search=${search}`); setSearch('') }
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Shop' },
    { to: '/products?category=running', label: 'Running' },
    { to: '/products?category=casual', label: 'Casual' },
    { to: '/products?category=sports', label: 'Sports' },
  ]

  const iconClass = `p-2 rounded-full transition-colors ${scrolled || location.pathname !== '/' ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/10'}`

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl gradient-orange flex items-center justify-center shadow-lg">
                <span className="text-white font-black text-lg">D</span>
              </div>
              <span className={`font-black text-xl tracking-tight ${scrolled ? 'text-slate-900' : location.pathname === '/' ? 'text-white' : 'text-slate-900'}`}>
                DVS<span className="text-orange-500">149</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to}
                  className={`text-sm font-medium transition-colors hover:text-orange-500 ${
                    scrolled || location.pathname !== '/' ? 'text-slate-700' : 'text-white/90'
                  }`}
                >{link.label}</Link>
              ))}
            </div>

            {/* Right */}
            <div className="flex items-center gap-1">
              <form onSubmit={handleSearch} className="hidden md:flex items-center mr-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${
                  scrolled || location.pathname !== '/' ? 'border-slate-200 bg-slate-50' : 'border-white/30 bg-white/10'
                }`}>
                  <Search size={14} className={scrolled || location.pathname !== '/' ? 'text-slate-400' : 'text-white/70'} />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search shoes..."
                    className={`bg-transparent text-sm outline-none w-32 ${
                      scrolled || location.pathname !== '/' ? 'text-slate-700 placeholder:text-slate-400' : 'text-white placeholder:text-white/50'
                    }`} />
                </div>
              </form>

              {/* Wishlist button — only for logged-in users */}
              {user && (
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => setWishlistOpen(true)}
                  className={`relative ${iconClass}`}>
                  <Heart size={20} fill={wishlist.length > 0 ? 'currentColor' : 'none'}
                    className={wishlist.length > 0 ? 'text-red-500' : ''} />
                  {wishlist.length > 0 && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {wishlist.length}
                    </motion.span>
                  )}
                </motion.button>
              )}

              {/* Cart */}
              <Link to="/cart" className="relative">
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className={iconClass}>
                  <ShoppingCart size={20} />
                  {count > 0 && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {count}
                    </motion.span>
                  )}
                </motion.div>
              </Link>

              {user ? (
                <div className="relative ml-1">
                  <motion.button whileHover={{ scale: 1.05 }} onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-orange-200 bg-orange-50 text-orange-700 text-sm font-medium">
                    <User size={16} />
                    <span className="hidden sm:block">{user.name.split(' ')[0]}</span>
                  </motion.button>
                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50">
                        {user.role === 'admin' && (
                          <Link to="/admin" onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600">
                            <Settings size={15} /> Admin Panel
                          </Link>
                        )}
                        <Link to="/orders" onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600">
                          <Package size={15} /> My Orders
                        </Link>
                        <Link to="/profile" onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600">
                          <User size={15} /> Profile
                        </Link>
                        <div className="border-t border-slate-100 mt-1 pt-1">
                          <button onClick={handleLogout}
                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50">
                            <LogOut size={15} /> Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2 ml-1">
                  <Link to="/login">
                    <motion.button whileHover={{ scale: 1.05 }}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        scrolled || location.pathname !== '/' ? 'text-slate-700 hover:text-orange-500' : 'text-white hover:text-orange-300'
                      }`}>Login</motion.button>
                  </Link>
                  <Link to="/register">
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      className="px-4 py-1.5 rounded-full bg-orange-500 text-white text-sm font-medium hover:bg-orange-600 shadow-lg shadow-orange-500/30">
                      Sign Up
                    </motion.button>
                  </Link>
                </div>
              )}

              <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-slate-700 ml-1">
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-white border-t border-slate-100 shadow-lg overflow-hidden">
              <div className="px-4 py-4 space-y-1">
                {navLinks.map(link => (
                  <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-slate-700 hover:bg-orange-50 hover:text-orange-600 font-medium text-sm">
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Wishlist Drawer */}
      <AnimatePresence>
        {wishlistOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setWishlistOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-full max-w-sm bg-white z-50 shadow-2xl flex flex-col">

              {/* Drawer header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Heart size={18} className="text-red-500 fill-red-500" />
                  <h2 className="font-black text-slate-900">My Wishlist</h2>
                  {wishlist.length > 0 && (
                    <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">{wishlist.length}</span>
                  )}
                </div>
                <button onClick={() => setWishlistOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">
                  <X size={18} />
                </button>
              </div>

              {/* Items */}
              <div className="flex-1 overflow-y-auto py-3">
                {wishlist.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center px-6">
                    <div className="text-6xl mb-4">🤍</div>
                    <p className="font-bold text-slate-700 mb-1">Your wishlist is empty</p>
                    <p className="text-slate-400 text-sm mb-5">Save your favourite shoes here</p>
                    <button onClick={() => { setWishlistOpen(false); navigate('/products') }}
                      className="gradient-orange text-white px-5 py-2.5 rounded-full font-bold text-sm shadow-lg">
                      Browse Shoes
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1 px-3">
                    {wishlist.map(product => (
                      <motion.div key={product.id} layout
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 group">
                        <img src={product.featured_image} alt={product.name}
                          className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-900 text-sm truncate">{product.name}</p>
                          <p className="text-xs text-orange-500 font-medium">{product.brand}</p>
                          <p className="text-sm font-black text-slate-900 mt-0.5">
                            ${parseFloat(product.sale_price ?? product.price).toFixed(2)}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <button onClick={() => { navigate(`/products/${product.id}`); setWishlistOpen(false) }}
                            className="text-xs bg-orange-500 text-white px-3 py-1.5 rounded-lg font-semibold hover:bg-orange-600 transition-colors">
                            View
                          </button>
                          <button onClick={() => { toggleWishlist(product); toast('Removed from wishlist', { icon: '💔' }) }}
                            className="text-xs text-red-400 hover:text-red-600 flex items-center justify-center gap-1 py-1">
                            <Trash2 size={12} /> Remove
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
