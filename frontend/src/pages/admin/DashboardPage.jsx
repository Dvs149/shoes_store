import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { DollarSign, ShoppingCart, Package, Users, TrendingUp, TrendingDown, ArrowRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getDashboard } from '../../api/dashboard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const STATUS_COLORS = { pending: '#F59E0B', processing: '#3B82F6', shipped: '#8B5CF6', delivered: '#10B981', cancelled: '#EF4444' }

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { getDashboard().then(r => setData(r.data)).finally(() => setLoading(false)) }, [])

  if (loading) return <LoadingSpinner text="Loading dashboard..." />
  if (!data) return <div className="flex items-center justify-center h-64 text-slate-400">Failed to load dashboard data.</div>

  const stats = [
    { label: 'Total Revenue', value: `$${parseFloat(data.stats.totalRevenue).toFixed(2)}`, icon: DollarSign, color: 'bg-emerald-500', trend: '+12.5%', up: true },
    { label: 'Total Orders', value: data.stats.totalOrders, icon: ShoppingCart, color: 'bg-blue-500', trend: '+8.2%', up: true },
    { label: 'Total Products', value: data.stats.totalProducts, icon: Package, color: 'bg-purple-500', trend: '+3', up: true },
    { label: 'Customers', value: data.stats.totalCustomers, icon: Users, color: 'bg-orange-500', trend: '+15.4%', up: true },
  ]

  const orderStatusData = data.ordersByStatus?.map(s => ({ name: s.status, value: s.count, color: STATUS_COLORS[s.status] })) || []

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, trend, up }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center shadow-lg`}>
                <Icon size={20} className="text-white" />
              </div>
              <span className={`flex items-center gap-1 text-xs font-bold ${up ? 'text-emerald-500' : 'text-red-500'}`}>
                {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{trend}
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900 mb-1">{value}</p>
            <p className="text-xs text-slate-500 font-medium">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-black text-slate-900">Monthly Revenue</h3>
              <p className="text-sm text-slate-400">Sales performance overview</p>
            </div>
          </div>
          {data.monthlySales?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.monthlySales} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <Tooltip formatter={v => [`$${parseFloat(v).toFixed(2)}`, 'Revenue']}
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="revenue" fill="#F97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-400">No sales data yet</div>
          )}
        </div>

        {/* Orders by Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-black text-slate-900 mb-2">Orders by Status</h3>
          <p className="text-sm text-slate-400 mb-4">Current distribution</p>
          {orderStatusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={orderStatusData} dataKey="value" cx="50%" cy="50%" outerRadius={70} innerRadius={35}>
                    {orderStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {orderStatusData.map(s => (
                  <div key={s.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ background: s.color }} />
                      <span className="text-xs capitalize font-medium text-slate-600">{s.name}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-900">{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-400 text-sm">No orders yet</div>
          )}
        </div>
      </div>

      {/* Recent Orders + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-black text-slate-900">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs text-orange-500 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentOrders?.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No orders yet</p>}
            {data.recentOrders?.map(order => (
              <div key={order.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                  <ShoppingCart size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{order.order_number}</p>
                  <p className="text-xs text-slate-500">{order.user?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-900">${parseFloat(order.total).toFixed(2)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize`}
                    style={{ background: STATUS_COLORS[order.status] + '20', color: STATUS_COLORS[order.status] }}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-black text-slate-900">Top Products</h3>
            <Link to="/admin/products" className="text-xs text-orange-500 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {data.topProducts?.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No sales data yet</p>}
            {data.topProducts?.map((product, i) => (
              <div key={product.id} className="flex items-center gap-3">
                <span className="text-xs font-black text-slate-400 w-5">{i + 1}</span>
                <img src={product.featured_image} alt={product.name}
                  className="w-10 h-10 rounded-xl object-cover bg-slate-50" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{product.name}</p>
                  <p className="text-xs text-slate-400">{product.sold} sold</p>
                </div>
                <span className="text-sm font-black text-emerald-600">${parseFloat(product.revenue).toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
