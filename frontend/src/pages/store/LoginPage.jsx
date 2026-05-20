import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react'
import { login } from '../../api/auth'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { saveAuth } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await login(form)
      saveAuth(data.user, data.token)
      toast.success(`Welcome back, ${data.user.name}!`)
      navigate(data.user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 gradient-brand relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-white max-w-md">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                <span className="text-white font-black text-2xl">D</span>
              </div>
              <span className="font-black text-3xl">DVS<span className="text-orange-400">149</span></span>
            </div>
            <h2 className="text-4xl font-black mb-4 leading-tight">Welcome<br/>Back</h2>
            <p className="text-white/70 text-lg mb-8">Sign in to access your account, view orders and continue shopping.</p>
            <div className="grid grid-cols-2 gap-4">
              {['50K+ Customers', 'Free Returns', 'Premium Quality', '24/7 Support'].map(t => (
                <div key={t} className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-sm font-semibold border border-white/20">{t}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl gradient-orange flex items-center justify-center">
              <span className="text-white font-black text-lg">D</span>
            </div>
            <span className="font-black text-xl">DVS<span className="text-orange-500">149</span></span>
          </div>

          <h1 className="text-3xl font-black text-slate-900 mb-2">Sign In</h1>
          <p className="text-slate-500 mb-8">Don't have an account? <Link to="/register" className="text-orange-500 font-semibold hover:underline">Sign up</Link></p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 transition-colors" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPwd ? 'text' : 'password'} required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-12 py-3.5 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 transition-colors" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="w-full gradient-orange text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 disabled:opacity-70">
              {loading ? 'Signing in...' : <><span>Sign In</span><ArrowRight size={18} /></>}
            </motion.button>
          </form>

          <div className="group mt-6 h-8 cursor-default relative flex items-end">
            <div className="w-full overflow-hidden max-h-0 group-hover:max-h-24 transition-all duration-300 ease-in-out">
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs font-bold text-blue-700 mb-2">Demo Credentials</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-blue-600">Admin: admin@shoesstore.com / password</p>
                  <button type="button" onClick={() => setForm({ email: 'admin@shoesstore.com', password: 'password' })}
                    className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-md hover:bg-blue-600 transition-colors ml-2 shrink-0">
                    Use
                  </button>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-blue-600">Customer: john@example.com / password</p>
                  <button type="button" onClick={() => setForm({ email: 'john@example.com', password: 'password' })}
                    className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-md hover:bg-blue-600 transition-colors ml-2 shrink-0">
                    Use
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
