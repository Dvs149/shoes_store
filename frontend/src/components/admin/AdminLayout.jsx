import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, Package, ShoppingCart, Users, Tag, LogOut, Menu, X, ChevronRight, Bell, Settings } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { logout } from '../../api/auth'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/admin/customers', icon: Users, label: 'Customers' },
  { to: '/admin/categories', icon: Tag, label: 'Categories' },
  { to: '/admin/products', icon: Package, label: 'Products' },
  { to: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
]

export default function AdminLayout({ children }) {
  const { user, clearAuth } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const handleLogout = async () => {
    try { await logout() } catch {}
    clearAuth(); toast.success('Logged out'); navigate('/login')
  }

  const isActive = (to, exact) => exact ? location.pathname === to : location.pathname.startsWith(to)

  const Sidebar = ({ mobile = false }) => (
    <div className={`flex flex-col h-full bg-slate-900 text-white ${mobile ? 'w-72' : collapsed ? 'w-16' : 'w-64'} transition-all duration-300`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-9 h-9 rounded-xl gradient-orange flex items-center justify-center flex-shrink-0">
          <span className="text-white font-black text-base">D</span>
        </div>
        {(!collapsed || mobile) && <span className="font-black text-lg">DVS<span className="text-orange-400">149</span> <span className="text-slate-400 text-xs font-normal">Admin</span></span>}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, exact }) => {
          const active = isActive(to, exact)
          return (
            <Link key={to} to={to} onClick={() => mobile && setMobileSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${
                active ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}>
              <Icon size={18} className="flex-shrink-0" />
              {(!collapsed || mobile) && <span className="text-sm font-semibold">{label}</span>}
              {(!collapsed || mobile) && active && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/10 p-3">
        <Link to="/" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white text-sm font-semibold mb-1`}>
          <Settings size={18} className="flex-shrink-0" />
          {(!collapsed || mobile) && 'View Store'}
        </Link>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-red-500/20 hover:text-red-400 text-sm font-semibold">
          <LogOut size={18} className="flex-shrink-0" />
          {(!collapsed || mobile) && 'Sign Out'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)} className="fixed inset-0 bg-black/50 z-40 md:hidden" />
            <motion.div initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
              className="fixed left-0 top-0 h-full z-50 md:hidden">
              <Sidebar mobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => { setMobileSidebarOpen(true) }} className="md:hidden text-slate-500"><Menu size={20} /></button>
            <button onClick={() => setCollapsed(!collapsed)} className="hidden md:block text-slate-500 hover:text-orange-500">
              <Menu size={20} />
            </button>
            <div className="hidden md:block">
              <h1 className="text-base font-black text-slate-900">
                {navItems.find(n => isActive(n.to, n.exact))?.label || 'Admin'}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-slate-500 hover:text-orange-500 hover:bg-orange-50 rounded-xl">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full" />
            </button>
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl">
              <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-black">
                {user?.name?.charAt(0)}
              </div>
              <span className="text-sm font-semibold text-slate-700 hidden sm:block">{user?.name?.split(' ')[0]}</span>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
