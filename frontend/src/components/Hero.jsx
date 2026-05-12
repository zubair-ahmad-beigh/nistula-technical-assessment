import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

const STATS = [
  { value: '< 3s',           label: 'Avg Response' },
  { value: '6 Types',        label: 'Query Classes' },
  { value: 'claude-sonnet',  label: 'AI Model' },
  { value: '5 Channels',     label: 'Integrations' },
]

export default function Hero() {
  return (
    <section className="pb-10 pt-12">
      {/* ── Eyebrow ──────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-5 flex items-center justify-center gap-2"
      >
        <div
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-medium"
          style={{
            background: 'rgba(99,102,241,0.1)',
            border: '1px solid rgba(99,102,241,0.2)',
            color: '#A5B4FC',
          }}
        >
          <Sparkles className="h-3 w-3" />
          Nistula Technical Assessment · Live Demo
        </div>
      </motion.div>

      {/* ── Headline ─────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.08 }}
        className="mb-4 text-center"
      >
        <h1
          className="font-display text-[2.75rem] font-bold leading-[1.12] tracking-tight sm:text-5xl"
          style={{ letterSpacing: '-0.02em' }}
        >
          <span className="text-white">AI Guest Message</span>
          <br />
          <span className="text-gradient-main">Handling System</span>
        </h1>
      </motion.div>

      {/* ── Subtitle ─────────────────────────── */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.18 }}
        className="mx-auto mb-10 max-w-xl text-center text-[0.9375rem] leading-relaxed"
        style={{ color: 'rgba(148,163,184,0.75)' }}
      >
        Classify, draft, and route guest messages from any hospitality
        channel — powered by Claude Sonnet with confidence-based action routing.
      </motion.p>

      {/* ── Stat strip ───────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.28 }}
        className="mx-auto grid max-w-xl grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {STATS.map(({ value, label }) => (
          <div
            key={label}
            className="card flex flex-col items-center gap-1 py-3.5"
          >
            <span className="text-sm font-semibold text-white">{value}</span>
            <span
              className="text-[10px] font-medium uppercase tracking-widest"
              style={{ color: 'rgba(148,163,184,0.5)' }}
            >
              {label}
            </span>
          </div>
        ))}
      </motion.div>
    </section>
  )
}
