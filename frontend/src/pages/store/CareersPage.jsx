export default function CareersPage() {
  const openings = [
    { role: 'Frontend Developer', type: 'Full-time', location: 'Remote' },
    { role: 'UX Designer', type: 'Full-time', location: 'On-site' },
    { role: 'Customer Support Specialist', type: 'Part-time', location: 'Remote' },
    { role: 'Inventory Manager', type: 'Full-time', location: 'On-site' },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Careers</h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">Join our team and help us bring premium footwear to everyone. We're always looking for passionate people.</p>
      </div>

      <div className="space-y-4">
        {openings.map(({ role, type, location }) => (
          <div key={role} className="flex items-center justify-between p-5 bg-white border-2 border-slate-100 rounded-2xl hover:border-orange-200 transition-colors">
            <div>
              <h3 className="font-bold text-slate-900">{role}</h3>
              <p className="text-sm text-slate-500 mt-0.5">{type} · {location}</p>
            </div>
            <button className="text-sm font-bold text-orange-500 hover:text-orange-600 transition-colors">Apply →</button>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-orange-50 rounded-2xl p-8 border border-orange-100 text-center">
        <h2 className="text-xl font-black text-slate-900 mb-2">Don't see a fit?</h2>
        <p className="text-slate-500 text-sm mb-4">Send us your resume and we'll keep you in mind for future openings.</p>
        <a href="mailto:careers@dvs149.com" className="inline-block bg-orange-500 text-white font-bold px-6 py-2.5 rounded-xl text-sm hover:bg-orange-600 transition-colors">
          Send Resume
        </a>
      </div>
    </div>
  )
}
