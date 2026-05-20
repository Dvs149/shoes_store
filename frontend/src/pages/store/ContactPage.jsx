import { useState } from 'react'
import { Mail, Phone, MapPin } from 'lucide-react'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = e => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Contact Us</h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">Have a question or need help? We'd love to hear from you.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-6">
          {[
            { Icon: Mail, label: 'Email', value: 'support@dvs149.com' },
            { Icon: Phone, label: 'Phone', value: '+1 (800) 149-SHOE' },
            { Icon: MapPin, label: 'Address', value: '123 Sneaker Lane, Shoe City, SC 10001' },
          ].map(({ Icon, label, value }) => (
            <div key={label} className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl gradient-orange flex items-center justify-center shrink-0">
                <Icon size={16} className="text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</p>
                <p className="text-slate-800 font-medium mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {sent ? (
          <div className="flex items-center justify-center bg-green-50 rounded-2xl border border-green-100 p-8 text-center">
            <div>
              <div className="text-3xl mb-3">✓</div>
              <h3 className="font-black text-slate-900 text-lg mb-1">Message Sent!</h3>
              <p className="text-slate-500 text-sm">We'll get back to you within 24 hours.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { key: 'name', label: 'Your Name', type: 'text', placeholder: 'John Doe' },
              { key: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">{label}</label>
                <input type={type} required placeholder={placeholder} value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 transition-colors" />
              </div>
            ))}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Message</label>
              <textarea required rows={4} placeholder="How can we help?" value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 transition-colors resize-none" />
            </div>
            <button type="submit" className="w-full gradient-orange text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-orange-500/30 hover:opacity-90 transition-opacity">
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
