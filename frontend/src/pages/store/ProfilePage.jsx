import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Lock, Save, Eye, EyeOff, Package, Heart, CheckCircle } from 'lucide-react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const TAB = { info: 'info', password: 'password' }

export default function ProfilePage() {
  const { user, saveAuth } = useAuth()
  const { wishlist, setWishlistOpen } = useWishlist()
  const navigate = useNavigate()
  const [tab, setTab] = useState(TAB.info)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [stats, setStats] = useState({ orders: 0, wishlist: 0 })

  const [form, setForm] = useState({ name: '', phone: '' })
  const [pwForm, setPwForm] = useState({ current_password: '', password: '', password_confirmation: '' })
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false })

  useEffect(() => {
    api.get('/profile').then(r => {
      setForm({ name: r.data.name || '', phone: r.data.phone || '' })
    }).finally(() => setLoading(false))

    api.get('/orders').then(r => setStats(s => ({ ...s, orders: r.data.length })))
  }, [])

  useEffect(() => {
    setStats(s => ({ ...s, wishlist: wishlist.length }))
  }, [wishlist])

  const handleUpdateInfo = async e => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      const r = await api.put('/profile', form)
      // Update auth context with new name
      const token = localStorage.getItem('token')
      saveAuth(r.data, token)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async e => {
    e.preventDefault()
    if (pwForm.password !== pwForm.password_confirmation) { toast.error('Passwords do not match'); return }
    setSaving(true)
    try {
      await api.post('/profile/password', pwForm)
      toast.success('Password changed!')
      setPwForm({ current_password: '', password: '', password_confirmation: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="pt-20"><LoadingSpinner text="Loading profile..." /></div>

  const avatar = (user?.name || 'U').charAt(0).toUpperCase()

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 py-10">

        {/* Profile header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 mb-6 flex flex-col sm:flex-row items-center gap-5">
          <div className="w-20 h-20 rounded-2xl gradient-orange flex items-center justify-center text-white font-black text-3xl shadow-lg shadow-orange-200">
            {avatar}
          </div>
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl font-black text-slate-900">{user?.name}</h1>
            <p className="text-slate-500 text-sm">{user?.email}</p>
            <span className="inline-block mt-1 bg-orange-100 text-orange-600 text-xs font-bold px-3 py-0.5 rounded-full capitalize">{user?.role}</span>
          </div>
          {/* Quick stats */}
          <div className="flex gap-6">
            <button onClick={() => navigate('/orders')} className="flex flex-col items-center gap-1 group">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                <Package size={20} className="text-orange-500" />
              </div>
              <span className="text-lg font-black text-slate-900">{stats.orders}</span>
              <span className="text-xs text-slate-400">Orders</span>
            </button>
            <button onClick={() => setWishlistOpen(true)} className="flex flex-col items-center gap-1 group">
              <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center group-hover:bg-red-100 transition-colors">
                <Heart size={20} className="text-red-500 fill-red-500" />
              </div>
              <span className="text-lg font-black text-slate-900">{stats.wishlist}</span>
              <span className="text-xs text-slate-400">Wishlist</span>
            </button>
          </div>
        </motion.div>

        {/* Tabs + Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">

          {/* Tab bar */}
          <div className="flex border-b border-slate-100">
            {[
              { key: TAB.info, label: 'Personal Info', icon: User },
              { key: TAB.password, label: 'Change Password', icon: Lock },
            ].map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => setTab(key)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold border-b-2 transition-colors ${
                  tab === key ? 'border-orange-500 text-orange-500' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          <div className="p-6 max-w-lg">
            {tab === TAB.info && (
              <form onSubmit={handleUpdateInfo} className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Full Name</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:border-orange-400 transition-colors"
                      placeholder="Your full name" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Email</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={user?.email} disabled
                      className="w-full border border-slate-100 rounded-xl pl-9 pr-4 py-2.5 text-sm bg-slate-50 text-slate-400 cursor-not-allowed" />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Phone</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      className="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:border-orange-400 transition-colors"
                      placeholder="Your phone number" />
                  </div>
                </div>

                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={saving}
                  className="flex items-center gap-2 gradient-orange text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-orange-200 disabled:opacity-60 text-sm">
                  {saving ? 'Saving…' : <><Save size={15} /> Save Changes</>}
                </motion.button>
              </form>
            )}

            {tab === TAB.password && (
              <form onSubmit={handleChangePassword} className="space-y-5">
                {[
                  { key: 'current_password', label: 'Current Password', showKey: 'current' },
                  { key: 'password', label: 'New Password', showKey: 'new' },
                  { key: 'password_confirmation', label: 'Confirm New Password', showKey: 'confirm' },
                ].map(({ key, label, showKey }) => (
                  <div key={key}>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">{label}</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPw[showKey] ? 'text' : 'password'}
                        value={pwForm[key]}
                        onChange={e => setPwForm(f => ({ ...f, [key]: e.target.value }))}
                        className="w-full border border-slate-200 rounded-xl pl-9 pr-10 py-2.5 text-sm outline-none focus:border-orange-400 transition-colors"
                        placeholder="••••••••" />
                      <button type="button" onClick={() => setShowPw(s => ({ ...s, [showKey]: !s[showKey] }))}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        {showPw[showKey] ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                ))}

                {pwForm.password && pwForm.password_confirmation && (
                  <div className={`flex items-center gap-2 text-xs font-medium ${pwForm.password === pwForm.password_confirmation ? 'text-green-600' : 'text-red-500'}`}>
                    <CheckCircle size={13} />
                    {pwForm.password === pwForm.password_confirmation ? 'Passwords match' : 'Passwords do not match'}
                  </div>
                )}

                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={saving}
                  className="flex items-center gap-2 gradient-orange text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-orange-200 disabled:opacity-60 text-sm">
                  {saving ? 'Saving…' : <><Lock size={15} /> Update Password</>}
                </motion.button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
