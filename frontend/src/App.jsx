import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

import Navbar      from './components/Navbar'
import Hero        from './components/Hero'
import MessageForm from './components/MessageForm'
import ResponseCard from './components/ResponseCard'
import LoadingCard  from './components/LoadingCard'
import ErrorCard    from './components/ErrorCard'
import EmptyState   from './components/EmptyState'
import { processGuestMessage, checkHealth } from './api/client'

export default function App() {
  const [apiStatus, setApiStatus]   = useState('unknown')
  const [isLoading, setIsLoading]   = useState(false)
  const [response,  setResponse]    = useState(null)
  const [error,     setError]       = useState(null)
  const [lastPayload, setLastPayload] = useState(null)

  /* ── Health polling ─────────────────── */
  useEffect(() => {
    const ping = async () => {
      try { await checkHealth(); setApiStatus('healthy') }
      catch { setApiStatus('offline') }
    }
    ping()
    const t = setInterval(ping, 30000)
    return () => clearInterval(t)
  }, [])

  /* ── Submit ──────────────────────────── */
  const handleSubmit = async (payload) => {
    setIsLoading(true)
    setError(null)
    setResponse(null)
    setLastPayload(payload)
    try {
      const data = await processGuestMessage(payload)
      setResponse(data)
      const action = data.action.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
      const pct    = Math.round(data.confidence_score * 100)
      toast.success(`${action} · ${pct}% confidence`, { duration: 3500 })
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Could not reach the backend API.'
      setError(msg)
      toast.error('Failed to process message')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar apiStatus={apiStatus} />

      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Hero />

        {/* ── Two-column grid ─────────────── */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">

          {/* Left — Input */}
          <div className="lg:sticky lg:top-20">
            <MessageForm onSubmit={handleSubmit} isLoading={isLoading} />
          </div>

          {/* Right — Output */}
          <div>
            <AnimatePresence mode="wait">
              {isLoading     && <LoadingCard key="loading" />}
              {!isLoading && error     && <ErrorCard key="error" message={error} onRetry={() => lastPayload && handleSubmit(lastPayload)} />}
              {!isLoading && !error && response  && <ResponseCard key={response.message_id} data={response} />}
              {!isLoading && !error && !response && <EmptyState key="empty" />}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Footer ──────────────────────── */}
        <footer
          className="mt-20 border-t pt-7 text-center text-[11px]"
          style={{ borderColor: 'rgba(255,255,255,0.06)', color: 'rgba(148,163,184,0.3)' }}
        >
          Nistula Guest Message Handling System · Technical Assessment · FastAPI + Claude AI + React + Vite
        </footer>
      </main>
    </div>
  )
}
