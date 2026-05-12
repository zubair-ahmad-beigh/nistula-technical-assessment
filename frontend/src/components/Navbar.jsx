import { motion } from 'framer-motion'
import { BotMessageSquare, Wifi, WifiOff, ChevronRight } from 'lucide-react'

export default function Navbar({ apiStatus }) {
  const online = apiStatus === 'healthy'

  return (
    <header className="sticky top-0 z-50"
      style={{
        background: 'rgba(6, 9, 18, 0.82)',
        borderBottom: '1px solid rgba(255,255,255,0.065)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
      }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">

        {/* ── Logo ─────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2.5"
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{
              background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
              boxShadow: '0 2px 12px rgba(79,70,229,0.4)',
            }}
          >
            <BotMessageSquare className="h-4 w-4 text-white" strokeWidth={2} />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold tracking-tight text-white">Nistula</span>
            <span
              className="rounded px-1.5 py-0.5 text-[10px] font-bold tracking-widest uppercase"
              style={{ background: 'rgba(99,102,241,0.15)', color: '#A5B4FC', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              GMS
            </span>
          </div>
        </motion.div>

        {/* ── Nav links ────────────────────────── */}
        <nav className="hidden items-center gap-0.5 sm:flex">
          <a href="#" className="nav-link active">Dashboard</a>
          <a href="#" className="nav-link">Conversations</a>
          <a href="#" className="nav-link">Properties</a>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link flex items-center gap-1"
          >
            API Docs <ChevronRight className="h-3 w-3 opacity-50" />
          </a>
        </nav>

        {/* ── Status pill ──────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold"
          style={{
            background: online ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)',
            border: `1px solid ${online ? 'rgba(16,185,129,0.25)' : 'rgba(244,63,94,0.25)'}`,
            color: online ? '#6EE7B7' : '#FCA5A5',
          }}
        >
          {online ? (
            <>
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              API Online
            </>
          ) : (
            <><WifiOff className="h-3 w-3" /> Offline</>
          )}
        </motion.div>

      </div>
    </header>
  )
}
