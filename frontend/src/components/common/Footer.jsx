import { Link } from 'react-router-dom'
import { AtSign, MessageCircle, Globe, Play } from 'lucide-react'

const socialIcons = [AtSign, MessageCircle, Globe, Play]

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl gradient-orange flex items-center justify-center">
                <span className="text-white font-black text-lg">D</span>
              </div>
              <span className="font-black text-xl">DVS<span className="text-orange-500">149</span></span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Premium footwear for every step of your journey. Quality shoes that define your style.
            </p>
            <div className="flex gap-3">
              {socialIcons.map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-orange-500 hover:text-white transition-all">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {[
            { title: 'Shop', links: [['Running', '/products?category=running'], ['Casual', '/products?category=casual'], ['Sports', '/products?category=sports'], ['Formal', '/products?category=formal'], ['Boots', '/products?category=boots']] },
            { title: 'Customer', links: [['My Account', '/profile'], ['Orders', '/orders'], ['Cart', '/cart'], ['Checkout', '/checkout']] },
            { title: 'Company', links: [['About Us', '/about'], ['Careers', '/careers'], ['Contact', '/contact'], ['Blog', '/blog']] },
          ].map(section => (
            <div key={section.title}>
              <h4 className="font-bold text-white mb-4">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map(([label, href]) => (
                  <li key={label}>
                    <Link to={href} className="text-slate-400 text-sm hover:text-orange-400 transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">© 2025 DVS149. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="text-slate-500 text-sm hover:text-orange-400">Privacy Policy</a>
            <a href="#" className="text-slate-500 text-sm hover:text-orange-400">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
