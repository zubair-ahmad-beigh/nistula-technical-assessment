import { motion } from 'framer-motion'
import { BotMessageSquare } from 'lucide-react'

const FEATURES = [
  'Auto Query Classification',
  'Claude Sonnet AI Drafting',
  'Confidence Score Routing',
  'Multi-Channel Support',
]

export default function EmptyState() {
  return (
    <motion.div
      className="card flex flex-col items-center px-8 py-14 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.25 }}
    >
      {/* Icon */}
      <div
        className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl"
        style={{
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.2)',
        }}
      >
        <BotMessageSquare className="h-7 w-7" style={{ color: '#A5B4FC' }} />
      </div>

      <h3 className="mb-2 text-sm font-semibold text-white">
        Ready to process your first message
      </h3>
      <p className="mb-6 max-w-xs text-xs leading-5" style={{ color: 'rgba(148,163,184,0.5)' }}>
        Fill in the form, or click a quick-fill preset, then hit{' '}
        <span style={{ color: '#A5B4FC' }}>Generate AI Response</span> to run the full pipeline.
      </p>

      {/* Feature chips */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {FEATURES.map((f) => (
          <span
            key={f}
            className="rounded-full px-2.5 py-1 text-[10px] font-medium"
            style={{
              background: 'rgba(255,255,255,0.035)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'rgba(148,163,184,0.55)',
            }}
          >
            {f}
          </span>
        ))}
      </div>
    </motion.div>
  )
}
