'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { ExternalLink, Clock, CreditCard, CheckCircle, XCircle } from 'lucide-react'
import RabbitTimeline from './RabbitTimeline'
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils'
import type { Phase } from '@/types'

interface PhaseCardProps {
  phase: Phase
  submissionId: string
  firmName: string
  accountNumber: string
}

export default function PhaseCard({ phase, submissionId, firmName, accountNumber }: PhaseCardProps) {
  const [payLoading, setPayLoading] = useState(false)

  const handlePay = async () => {
    setPayLoading(true)
    try {
      const res = await fetch('/api/payments/create-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phaseId: phase.id }),
      })

      if (!res.ok) throw new Error('Failed to create invoice')

      const { invoiceUrl } = await res.json()
      window.open(invoiceUrl, '_blank')
      toast.success('Payment page opened! Complete payment to start your phase.')
    } catch (err) {
      toast.error('Failed to create payment. Please try again.')
    } finally {
      setPayLoading(false)
    }
  }

  const handleExpired = async (phaseId: string) => {
    try {
      await fetch('/api/phases/expire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phaseId }),
      })
    } catch {
      // Silent fail — admin can handle manually
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6 border border-white/8 hover:border-white/12 transition-all"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold">Phase {phase.phase_number}</h3>
            <span
              className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getStatusColor(phase.status)}`}
            >
              {getStatusLabel(phase.status)}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {firmName} · Account #{accountNumber}
          </p>
        </div>

        <div className="text-right text-sm text-muted-foreground">
          {phase.amount && (
            <div className="text-foreground font-medium">${phase.amount}</div>
          )}
          {phase.paid_at && (
            <div className="text-xs mt-0.5">Paid {formatDate(phase.paid_at)}</div>
          )}
        </div>
      </div>

      {/* Timeline */}
      {(phase.status === 'active' || phase.status === 'passed' || phase.status === 'failed' || phase.status === 'expired') &&
        phase.start_date &&
        phase.end_date && (
          <div className="mb-4">
            <RabbitTimeline phase={phase} onExpired={handleExpired} />
          </div>
        )}

      {/* Dates */}
      {phase.start_date && (
        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div className="p-3 bg-white/3 rounded-lg border border-white/5">
            <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Start Date
            </div>
            <div>{formatDate(phase.start_date)}</div>
          </div>
          {phase.end_date && (
            <div className="p-3 bg-white/3 rounded-lg border border-white/5">
              <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3" /> End Date
              </div>
              <div>{formatDate(phase.end_date)}</div>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      {phase.status === 'pending_payment' && (
        <button
          onClick={handlePay}
          disabled={payLoading}
          className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 text-white font-semibold rounded-xl transition-all duration-200"
        >
          {payLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <CreditCard className="w-4 h-4" />
              Pay & Start Phase {phase.phase_number}
            </>
          )}
        </button>
      )}

      {phase.status === 'passed' && (
        <div className="flex items-center gap-2 py-2 text-emerald-400 text-sm font-medium">
          <CheckCircle className="w-4 h-4" />
          Phase {phase.phase_number} successfully passed!
        </div>
      )}

      {(phase.status === 'failed' || phase.status === 'expired') && (
        <div className="flex items-center gap-2 py-2 text-red-400 text-sm font-medium">
          <XCircle className="w-4 h-4" />
          Contact support to retry this phase.
        </div>
      )}
    </motion.div>
  )
}
