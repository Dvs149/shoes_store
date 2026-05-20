import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Star, Shield, Truck, RotateCcw, Headphones, ChevronRight, Zap } from 'lucide-react'
import { getFeatured, getCategories } from '../../api/products'
import ProductCard from '../../components/store/ProductCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const heroImages = [
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1200&q=80',
  'https://images.unsplash.com/photo-1584735175315-9d5df23be4de?w=1200&q=80',
]

export default function HomePage() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [heroIndex, setHeroIndex] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([getFeatured(), getCategories()])
      .then(([f, c]) => { setFeatured(f.data); setCategories(c.data) })
      .finally(() => setLoading(false))

    const interval = setInterval(() => setHeroIndex(i => (i + 1) % heroImages.length), 5000)
    return () => clearInterval(interval)
  }, [])

  const features = [
    { icon: Truck, title: 'Free Shipping', desc: 'On orders over $100', color: 'bg-blue-50 text-blue-600' },
    { icon: RotateCcw, title: '30-Day Returns', desc: 'Easy no-hassle returns', color: 'bg-green-50 text-green-600' },
    { icon: Shield, title: 'Secure Payment', desc: '100% protected', color: 'bg-purple-50 text-purple-600' },
    { icon: Headphones, title: '24/7 Support', desc: 'Always here for you', color: 'bg-orange-50 text-orange-600' },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-screen min-h-[600px] overflow-hidden">
        {heroImages.map((img, i) => (
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: i === heroIndex ? 1 : 0 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0"
            style={{ backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/50 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 h-full flex items-center">
          <div className="max-w-xl">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <span className="inline-flex items-center gap-2 bg-orange-500/20 border border-orange-500/40 text-orange-400 text-sm px-4 py-1.5 rounded-full mb-6">
                <Zap size={14} /> New Collection 2025
              </span>
              <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
                Step Into
                <br />
                <span className="text-gradient">Excellence</span>
              </h1>
              <p className="text-lg text-white/70 mb-8 leading-relaxed">
                Discover premium footwear crafted for performance and style. From running tracks to city streets — we've got you covered.
              </p>
              <div className="flex flex-wrap gap-4">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/products')}
                  className="gradient-orange text-white px-8 py-3.5 rounded-full font-bold text-base shadow-2xl shadow-orange-500/40 flex items-center gap-2">
                  Shop Now <ArrowRight size={18} />
                </motion.button>
                <motion.button whileHover={{ scale: 1.05 }}
                  onClick={() => navigate('/products?featured=true')}
                  className="border border-white/40 text-white px-8 py-3.5 rounded-full font-semibold backdrop-blur-sm hover:bg-white/10">
                  View Featured
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {heroImages.map((_, i) => (
            <button key={i} onClick={() => setHeroIndex(i)}
              className={`rounded-full transition-all ${i === heroIndex ? 'bg-orange-500 w-8 h-2' : 'bg-white/40 w-2 h-2'}`} />
          ))}
        </div>
      </section>

      {/* Features Strip */}
      <section className="bg-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={20} />
                </div>
                <div>
                  <div className="font-bold text-white text-sm">{title}</div>
                  <div className="text-slate-400 text-xs">{desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-orange-500 font-semibold text-sm uppercase tracking-widest mb-2">Browse by</p>
              <h2 className="text-4xl font-black text-slate-900">Categories</h2>
            </div>
            <Link to="/products" className="flex items-center gap-1 text-orange-500 font-semibold hover:gap-2 transition-all">
              View All <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.slice(0, 5).map((cat, i) => (
              <motion.div key={cat.id} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}>
                <Link to={`/products?category=${cat.slug}`}
                  className="block relative overflow-hidden rounded-2xl aspect-square group shadow-sm">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="font-bold text-white text-lg">{cat.name}</h3>
                    <p className="text-white/70 text-xs">{cat.products_count} styles</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-orange-500 font-semibold text-sm uppercase tracking-widest mb-2">Handpicked</p>
              <h2 className="text-4xl font-black text-slate-900">Featured Shoes</h2>
            </div>
            <Link to="/products" className="flex items-center gap-1 text-orange-500 font-semibold hover:gap-2 transition-all">
              See All <ChevronRight size={16} />
            </Link>
          </div>

          {loading ? <LoadingSpinner text="Loading products..." /> : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Banner CTA */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl gradient-brand p-12 text-center">
            <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4">Up to 50% Off</h2>
              <p className="text-white/70 text-lg mb-8">Sale ends Sunday. Don't miss out on the best deals.</p>
              <motion.button whileHover={{ scale: 1.05 }} onClick={() => navigate('/products')}
                className="gradient-orange text-white px-10 py-4 rounded-full font-bold text-lg shadow-2xl shadow-orange-500/40">
                Shop the Sale
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
