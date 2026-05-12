import { motion } from 'framer-motion'
import { CheckCircle2, Clock, AlertTriangle, ShieldAlert, Tag, Bot, Cpu, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import JsonViewer from './JsonViewer'

/* ── Data maps ──────────────────────────────────────────────── */
const QUERY_META = {
  pre_sales_availability: { badgeClass: 'badge-indigo',  label: 'Availability'     },
  pre_sales_pricing:      { badgeClass: 'badge-cyan',    label: 'Pricing'           },
  post_sales_checkin:     { badgeClass: 'badge-violet',  label: 'Check-In'          },
  special_request:        { badgeClass: 'badge-amber',   label: 'Special Request'   },
  complaint:              { badgeClass: 'badge-rose',    label: 'Complaint'         },
  general_enquiry:        { badgeClass: 'badge-slate',   label: 'General Enquiry'   },
}

const ACTION_META = {
  auto_send:     { icon: CheckCircle2, badgeClass: 'badge-emerald', label: 'Auto Send',     desc: 'High confidence — reply will be delivered automatically.' },
  agent_review:  { icon: AlertTriangle,badgeClass: 'badge-amber',   label: 'Agent Review',  desc: 'Medium confidence — queued for human review before sending.' },
  escalate:      { icon: ShieldAlert,  badgeClass: 'badge-rose',    label: 'Escalated',     desc: 'Low confidence or complaint — routed to the senior support team.' },
}

/* ── Confidence bar ─────────────────────────────────────────── */
function ConfidenceBar({ score }) {
  const pct = Math.round(score * 100)
  const color =
    score > 0.85  ? 'linear-gradient(90deg, #10B981, #34D399)' :
    score >= 0.60 ? 'linear-gradient(90deg, #F59E0B, #FBBF24)' :
                    'linear-gradient(90deg, #F43F5E, #FB7185)'

  const textColor =
    score > 0.85  ? '#6EE7B7' :
    score >= 0.60 ? '#FCD34D' :
                    '#FCA5A5'

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="field-label mb-0">Confidence Score</span>
        <span className="text-lg font-bold tabular-nums" style={{ color: textColor }}>
          {pct}%
        </span>
      </div>
      {/* Track */}
      <div className="relative h-1.5 w-full overflow-hidden rounded-full"
           style={{ background: 'rgba(255,255,255,0.07)' }}>
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        />
      </div>
      {/* Threshold markers */}
      <div className="mt-1.5 flex justify-between text-[9px]" style={{ color: 'rgba(148,163,184,0.3)' }}>
        <span>0%</span>
        <span>60% review</span>
        <span>85% auto-send</span>
        <span>100%</span>
      </div>
    </div>
  )
}

/* ── Copy button for reply text ─────────────────────────────── */
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const handle = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success('Reply copied!')
      setTimeout(() => setCopied(false), 2000)
    } catch { toast.error('Copy failed') }
  }
  return (
    <button type="button" onClick={handle} className="btn-ghost py-1 px-2 text-[10px]">
      {copied ? <><Check className="h-3 w-3 text-emerald-400" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
    </button>
  )
}

/* ── Main component ─────────────────────────────────────────── */
export default function ResponseCard({ data }) {
  if (!data) return null

  const qMeta = QUERY_META[data.query_type] ?? { badgeClass: 'badge-slate', label: data.query_type }
  const aMeta = ACTION_META[data.action] ?? ACTION_META.agent_review
  const AIcon = aMeta.icon

  return (
    <motion.div
      key={data.message_id}
      className="space-y-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >

      {/* ── Meta card ─────────────────────────── */}
      <div className="card p-5 space-y-4">
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className={`badge ${qMeta.badgeClass}`}>
            <Tag className="h-2.5 w-2.5" />
            {qMeta.label}
          </span>
          <span className={`badge ${aMeta.badgeClass}`}>
            <AIcon className="h-2.5 w-2.5" />
            {aMeta.label}
          </span>
          {data.fallback_used && (
            <span className="badge badge-amber">⚠ Fallback</span>
          )}
          <span className="ml-auto font-mono text-[10px]" style={{ color: 'rgba(148,163,184,0.3)' }}>
            {data.message_id?.slice(0, 8)}…
          </span>
        </div>

        <hr className="divider" />

        {/* Confidence bar */}
        <ConfidenceBar score={data.confidence_score} />

        <hr className="divider" />

        {/* Action description */}
        <div className="flex items-start gap-2.5">
          <AIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" style={{ color: 'rgba(148,163,184,0.5)' }} />
          <p className="text-xs leading-relaxed" style={{ color: 'rgba(148,163,184,0.6)' }}>
            {aMeta.desc}
          </p>
        </div>
      </div>

      {/* ── AI Reply card ──────────────────────── */}
      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="flex h-6 w-6 items-center justify-center rounded-md"
              style={{ background: 'rgba(99,102,241,0.15)' }}
            >
              <Bot className="h-3.5 w-3.5" style={{ color: '#A5B4FC' }} />
            </div>
            <span className="text-xs font-semibold text-white">AI Drafted Reply</span>
            {data.ai_model_used && data.ai_model_used !== 'fallback' && (
              <span className="flex items-center gap-1 font-mono text-[10px]"
                    style={{ color: 'rgba(148,163,184,0.3)' }}>
                <Cpu className="h-2.5 w-2.5" />
                {data.ai_model_used}
              </span>
            )}
          </div>
          <CopyButton text={data.drafted_reply} />
        </div>

        {/* Reply bubble */}
        <div
          className="rounded-xl p-4"
          style={{
            background: 'rgba(255,255,255,0.025)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <p className="text-[13px] leading-6" style={{ color: 'rgba(226,232,240,0.85)' }}>
            {data.drafted_reply}
          </p>
        </div>
      </div>

      {/* ── Processing time ────────────────────── */}
      {data.processing_time_ms && (
        <div
          className="flex items-center gap-2 rounded-xl px-4 py-2.5"
          style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <Clock className="h-3.5 w-3.5" style={{ color: 'rgba(148,163,184,0.35)' }} />
          <span className="text-xs" style={{ color: 'rgba(148,163,184,0.45)' }}>Processing time</span>
          <span className="ml-auto font-mono text-xs font-medium" style={{ color: 'rgba(148,163,184,0.7)' }}>
            {data.processing_time_ms} ms
          </span>
        </div>
      )}

      {/* ── JSON viewer ────────────────────────── */}
      <JsonViewer data={data} />
    </motion.div>
  )
}
