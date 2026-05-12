import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, ChevronDown, User, MessageSquare, Hash, Building2, Loader2, Zap } from 'lucide-react'

const SOURCES = [
  { value: 'whatsapp',   label: 'WhatsApp',      emoji: '💬' },
  { value: 'airbnb',    label: 'Airbnb',         emoji: '🏠' },
  { value: 'booking',   label: 'Booking.com',    emoji: '📋' },
  { value: 'instagram', label: 'Instagram',      emoji: '📸' },
  { value: 'direct',    label: 'Direct Website', emoji: '🌐' },
]

const SAMPLES = [
  {
    label: 'Availability Query',
    payload: {
      source: 'whatsapp',
      guest_name: 'Rahul Sharma',
      message: 'Is the villa available from April 20 to 24? What is the rate for 2 adults?',
      booking_ref: 'NIS-2024-0891',
      property_id: 'villa-b1',
    },
  },
  {
    label: 'Check-In Info',
    payload: {
      source: 'direct',
      guest_name: 'James Wilson',
      message: 'Hi, we arrive tomorrow. What time is check-in and how do we collect the key?',
      booking_ref: 'NIS-2024-0910',
      property_id: 'villa-b1',
    },
  },
  {
    label: 'Guest Complaint',
    payload: {
      source: 'airbnb',
      guest_name: 'Priya Mehta',
      message: 'The WiFi is not working and the pool is dirty. This is completely unacceptable!',
      booking_ref: '',
      property_id: 'villa-b1',
    },
  },
  {
    label: 'Special Request',
    payload: {
      source: 'instagram',
      guest_name: 'Sofia Rossi',
      message: "We're celebrating our anniversary this weekend. Can you arrange a cake and flowers?",
      booking_ref: 'NIS-2024-0924',
      property_id: 'villa-b1',
    },
  },
]

function FieldIcon({ icon: Icon }) {
  return (
    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
      <Icon className="h-[15px] w-[15px]" style={{ color: 'rgba(148,163,184,0.4)' }} />
    </span>
  )
}

export default function MessageForm({ onSubmit, isLoading }) {
  const [form, setForm] = useState({
    source: 'whatsapp',
    guest_name: '',
    message: '',
    booking_ref: '',
    property_id: 'villa-b1',
  })

  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }))
  const valid = form.guest_name.trim() && form.message.trim()

  return (
    <motion.div
      className="card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 }}
    >
      {/* ── Header ─────────────────────────── */}
      <div className="mb-5 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}
          >
            <MessageSquare className="h-4 w-4" style={{ color: '#A5B4FC' }} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">New Guest Message</h2>
            <p className="mt-0.5 text-[11px]" style={{ color: 'rgba(148,163,184,0.5)' }}>
              Simulate an inbound message from any channel
            </p>
          </div>
        </div>
      </div>

      <hr className="divider mb-5" />

      {/* ── Quick Fill ─────────────────────── */}
      <div className="mb-5">
        <label className="field-label mb-2.5 flex items-center gap-1.5">
          <Zap className="h-3 w-3" style={{ color: '#A5B4FC' }} />
          Quick Fill
        </label>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setForm({ ...s.payload })}
              className="btn-ghost text-[11px]"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <hr className="divider mb-5" />

      {/* ── Form ───────────────────────────── */}
      <form onSubmit={(e) => { e.preventDefault(); if (valid) onSubmit({ ...form, timestamp: new Date().toISOString() }) }} className="space-y-4">

        {/* Row: Source + Property */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="source">Channel</label>
            <div className="relative">
              <select id="source" value={form.source} onChange={set('source')} className="field cursor-pointer pr-8">
                {SOURCES.map((s) => (
                  <option key={s.value} value={s.value}>{s.emoji} {s.label}</option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: 'rgba(148,163,184,0.4)' }}
              />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="property_id">Property ID</label>
            <div className="relative">
              <FieldIcon icon={Building2} />
              <input
                id="property_id"
                type="text"
                placeholder="villa-b1"
                value={form.property_id}
                onChange={set('property_id')}
                className="field pl-9"
                required
              />
            </div>
          </div>
        </div>

        {/* Guest Name */}
        <div>
          <label className="field-label" htmlFor="guest_name">Guest Name</label>
          <div className="relative">
            <FieldIcon icon={User} />
            <input
              id="guest_name"
              type="text"
              placeholder="Full name of the guest"
              value={form.guest_name}
              onChange={set('guest_name')}
              className="field pl-9"
              required
            />
          </div>
        </div>

        {/* Booking Ref */}
        <div>
          <label className="field-label" htmlFor="booking_ref">
            Booking Reference
            <span className="ml-1 normal-case tracking-normal" style={{ color: 'rgba(148,163,184,0.35)' }}>
              (optional)
            </span>
          </label>
          <div className="relative">
            <FieldIcon icon={Hash} />
            <input
              id="booking_ref"
              type="text"
              placeholder="NIS-2024-0891"
              value={form.booking_ref}
              onChange={set('booking_ref')}
              className="field pl-9"
            />
          </div>
        </div>

        {/* Message */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="field-label mb-0" htmlFor="message">Guest Message</label>
            <span className="text-[10px]" style={{ color: 'rgba(148,163,184,0.3)' }}>
              {form.message.length}/4000
            </span>
          </div>
          <textarea
            id="message"
            rows={4}
            placeholder="Enter the guest's message here…"
            value={form.message}
            onChange={set('message')}
            className="field resize-none leading-relaxed"
            required
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          id="submit-message"
          disabled={isLoading || !valid}
          className="btn-primary w-full py-3"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing with Claude AI…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Generate AI Response
            </>
          )}
        </button>
      </form>
    </motion.div>
  )
}
