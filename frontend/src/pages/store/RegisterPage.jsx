import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react'
import { register } from '../../api/auth'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { saveAuth } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password !== form.password_confirmation) { toast.error('Passwords do not match'); return }
    setLoading(true)
    try {
      const { data } = await register(form)
      saveAuth(data.user, data.token)
      toast.success('Account created successfully!')
      navigate('/')
    } catch (err) {
      const errors = err.response?.data?.errors
      if (errors) Object.values(errors).flat().forEach(m => toast.error(m))
      else toast.error('Registration failed')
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
            <h2 className="text-4xl font-black mb-4 leading-tight">Join the<br/>DVS149 Family</h2>
            <p className="text-white/70 text-lg">Create your account and start exploring premium footwear.</p>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md py-8">
          <h1 className="text-3xl font-black text-slate-900 mb-2">Create Account</h1>
          <p className="text-slate-500 mb-8">Already have an account? <Link to="/login" className="text-orange-500 font-semibold hover:underline">Sign in</Link></p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { key: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'John Smith' },
              { key: 'email', label: 'Email Address', icon: Mail, type: 'email', placeholder: 'you@example.com' },
              { key: 'phone', label: 'Phone (Optional)', icon: Phone, type: 'tel', placeholder: '+1 555-0100' },
            ].map(({ key, label, icon: Icon, type, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">{label}</label>
                <div className="relative">
                  <Icon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full pl-11 pr-4 py-3 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 transition-colors" />
                </div>
              </div>
            ))}

            {['password', 'password_confirmation'].map(field => (
              <div key={field}>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">
                  {field === 'password' ? 'Password' : 'Confirm Password'}
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={showPwd ? 'text' : 'password'} value={form[field]}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                    placeholder="Min 8 characters"
                    className="w-full pl-11 pr-12 py-3 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 transition-colors" />
                  {field === 'password' && (
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="w-full gradient-orange text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 disabled:opacity-70">
              {loading ? 'Creating account...' : <><span>Create Account</span><ArrowRight size={18} /></>}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
