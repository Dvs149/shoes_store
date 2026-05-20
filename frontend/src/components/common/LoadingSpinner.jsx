import { motion } from 'framer-motion'

export default function LoadingSpinner({ size = 'md', text }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className={`${sizes[size]} border-3 border-slate-200 border-t-orange-500 rounded-full`}
        style={{ borderWidth: 3 }} />
      {text && <p className="text-slate-500 text-sm">{text}</p>}
    </div>
  )
}
