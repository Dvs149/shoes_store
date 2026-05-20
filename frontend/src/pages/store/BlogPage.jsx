export default function BlogPage() {
  const posts = [
    { title: 'Top 5 Running Shoes for 2025', date: 'May 10, 2025', category: 'Running', excerpt: 'Discover the best running shoes this year that combine comfort and performance for every runner.' },
    { title: 'How to Choose the Right Shoe Size', date: 'Apr 22, 2025', category: 'Tips', excerpt: 'A step-by-step guide to measuring your feet and finding your perfect fit every time.' },
    { title: 'Caring for Your Leather Shoes', date: 'Apr 5, 2025', category: 'Care', excerpt: 'Simple tips to keep your leather footwear looking pristine and lasting for years.' },
    { title: 'The Rise of Sustainable Footwear', date: 'Mar 18, 2025', category: 'Trends', excerpt: 'Eco-friendly materials and ethical manufacturing are reshaping the shoe industry.' },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Blog</h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">Tips, trends, and stories from the world of footwear.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {posts.map(({ title, date, category, excerpt }) => (
          <div key={title} className="bg-white border-2 border-slate-100 rounded-2xl p-6 hover:border-orange-200 transition-colors cursor-pointer group">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-bold text-orange-500 bg-orange-50 px-2.5 py-1 rounded-full">{category}</span>
              <span className="text-xs text-slate-400">{date}</span>
            </div>
            <h3 className="font-black text-slate-900 text-lg mb-2 group-hover:text-orange-500 transition-colors">{title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{excerpt}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
