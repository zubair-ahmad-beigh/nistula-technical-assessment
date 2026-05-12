import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Copy, Check, Code2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function JsonViewer({ data }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const jsonStr = JSON.stringify(data, null, 2)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonStr)
      setCopied(true)
      toast.success('JSON copied!')
      setTimeout(() => setCopied(false), 2000)
    } catch { toast.error('Copy failed') }
  }

  return (
    <div className="card overflow-hidden">
      {/* Toggle */}
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between px-4 py-3 transition-colors duration-150"
        style={{ color: 'rgba(148,163,184,0.6)' }}
        onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.025)'}
        onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
      >
        <div className="flex items-center gap-2">
          <Code2 className="h-3.5 w-3.5" style={{ color: '#A5B4FC' }} />
          <span className="text-xs font-medium text-white">Raw JSON Response</span>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-3.5 w-3.5" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              className="relative"
              style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
            >
              {/* Copy button */}
              <button
                type="button"
                onClick={handleCopy}
                className="btn-ghost absolute right-3 top-3 z-10 py-1 px-2 text-[10px]"
              >
                {copied ? (
                  <><Check className="h-3 w-3 text-emerald-400" /> Copied</>
                ) : (
                  <><Copy className="h-3 w-3" /> Copy</>
                )}
              </button>

              {/* JSON */}
              <pre
                className="overflow-x-auto px-4 pb-4 pt-12 text-[11px] leading-5"
                style={{
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  color: 'rgba(52,211,153,0.8)',
                  background: 'rgba(0,0,0,0.2)',
                }}
              >
                <code>{jsonStr}</code>
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
