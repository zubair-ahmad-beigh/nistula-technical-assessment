import { motion } from 'framer-motion'
import { BrainCircuit, Loader2 } from 'lucide-react'

const STEPS = [
  'Receiving message…',
  'Classifying query type…',
  'Building property context prompt…',
  'Generating reply with Claude Sonnet…',
  'Computing confidence score…',
]

export default function LoadingCard() {
  return (
    <motion.div
      className="card p-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Header */}
      <div className="mb-5 flex items-center gap-3">
        <div
          className="relative flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
        >
          <BrainCircuit className="h-5 w-5" style={{ color: '#A5B4FC' }} />
          <span
            className="absolute -right-0.5 -top-0.5 flex h-3 w-3 items-center justify-center rounded-full"
            style={{ background: '#4F46E5' }}
          >
            <Loader2 className="h-2 w-2 animate-spin text-white" />
          </span>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Processing with Claude AI</p>
          <p className="text-[11px]" style={{ color: 'rgba(148,163,184,0.5)' }}>Typically 2–4 seconds</p>
        </div>
      </div>

      {/* Step list */}
      <div className="space-y-2.5">
        {STEPS.map((step, i) => (
          <motion.div
            key={step}
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.38, duration: 0.32 }}
          >
            <motion.div
              className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
              style={{ background: '#4F46E5' }}
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.1, 0.85] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.38 }}
            />
            <span className="text-xs" style={{ color: 'rgba(148,163,184,0.5)' }}>{step}</span>
          </motion.div>
        ))}
      </div>

      {/* Shimmer bars */}
      <div className="mt-6 space-y-2">
        <div className="skeleton h-2 w-full" />
        <div className="skeleton h-2 w-4/5" />
      </div>
    </motion.div>
  )
}
