export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl gradient-orange flex items-center justify-center">
            <span className="text-white font-black text-xl">D</span>
          </div>
          <span className="font-black text-2xl text-slate-900">DVS<span className="text-orange-500">149</span></span>
        </div>
        <h1 className="text-4xl font-black text-slate-900 mb-4">About Us</h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">Premium footwear for every step of your journey. We believe great shoes define your style and confidence.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {[
          { title: '50K+ Customers', desc: 'Trusted by shoe lovers across the country.' },
          { title: 'Premium Quality', desc: 'Every pair is crafted with the finest materials.' },
          { title: '24/7 Support', desc: 'Our team is always here to help you.' },
        ].map(({ title, desc }) => (
          <div key={title} className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-center">
            <h3 className="font-black text-slate-900 text-lg mb-2">{title}</h3>
            <p className="text-slate-500 text-sm">{desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-orange-50 rounded-2xl p-8 border border-orange-100">
        <h2 className="text-2xl font-black text-slate-900 mb-3">Our Mission</h2>
        <p className="text-slate-600 leading-relaxed">
          At DVS149, we are passionate about footwear that blends comfort, style, and durability. From running to casual to formal — we carry shoes for every occasion and every person. Our goal is to make premium footwear accessible to everyone.
        </p>
      </div>
    </div>
  )
}
