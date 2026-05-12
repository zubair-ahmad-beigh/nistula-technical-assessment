import { motion } from 'framer-motion'
import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErrorCard({ message, onRetry }) {
  return (
    <motion.div
      className="card p-5"
      style={{ borderColor: 'rgba(244,63,94,0.2)' }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)' }}
        >
          <AlertCircle className="h-4.5 w-4.5" style={{ color: '#FB7185' }} />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Request Failed</p>
          <p className="text-[11px]" style={{ color: 'rgba(148,163,184,0.5)' }}>
            Could not connect to the backend API
          </p>
        </div>
      </div>

      {/* Error message */}
      <div
        className="mb-4 rounded-lg p-3.5 text-xs leading-relaxed"
        style={{ background: 'rgba(244,63,94,0.07)', border: '1px solid rgba(244,63,94,0.15)', color: '#FCA5A5' }}
      >
        {message}
      </div>

      {/* Troubleshooting */}
      <div
        className="mb-4 rounded-lg p-3.5 space-y-1.5 font-mono text-[11px]"
        style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', color: 'rgba(148,163,184,0.55)' }}
      >
        <p className="font-sans font-semibold not-italic" style={{ color: 'rgba(148,163,184,0.8)' }}>Troubleshooting</p>
        <p>1. uvicorn app.main:app --reload --port 8000</p>
        <p>2. Set ANTHROPIC_API_KEY in backend/.env</p>
        <p>3. Check http://127.0.0.1:8000/health</p>
      </div>

      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-ghost w-full justify-center">
          <RefreshCw className="h-3.5 w-3.5" /> Try Again
        </button>
      )}
    </motion.div>
  )
}
