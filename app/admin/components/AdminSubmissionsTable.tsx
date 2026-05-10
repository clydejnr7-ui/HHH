'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Search, Filter, ChevronDown, ExternalLink, Edit2, Check } from 'lucide-react'
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils'
import type { Submission, Phase } from '@/types'

interface AdminSubmissionsTableProps {
  submissions: Submission[]
  onRefresh: () => void
}

const PHASE_STATUSES = ['pending_payment', 'active', 'passed', 'failed', 'expired'] as const

export default function AdminSubmissionsTable({
  submissions,
  onRefresh,
}: AdminSubmissionsTableProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [updatingPhase, setUpdatingPhase] = useState<string | null>(null)
  const [expandedSubmission, setExpandedSubmission] = useState<string | null>(null)

  const filtered = submissions.filter((s) => {
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      s.account_number.toLowerCase().includes(q) ||
      (s.profiles?.email || '').toLowerCase().includes(q) ||
      ((s.prop_firms as any)?.name || '').toLowerCase().includes(q)

    const matchesStatus =
      statusFilter === 'all' ||
      (s.phases || []).some((p) => p.status === statusFilter)

    return matchesSearch && matchesStatus
  })

  const updatePhaseStatus = async (phaseId: string, newStatus: string) => {
    setUpdatingPhase(phaseId)
    try {
      const res = await fetch('/api/admin/phases', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phaseId, status: newStatus }),
      })

      if (!res.ok) throw new Error('Failed to update phase')

      toast.success(`Phase status updated to ${getStatusLabel(newStatus)}`)
      onRefresh()
    } catch {
      toast.error('Failed to update phase status')
    } finally {
      setUpdatingPhase(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email, account number, firm..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500/50 transition-all text-sm"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-9 pr-8 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500/50 transition-all text-sm appearance-none"
          >
            <option value="all" className="bg-gray-900">All statuses</option>
            {PHASE_STATUSES.map((s) => (
              <option key={s} value={s} className="bg-gray-900">
                {getStatusLabel(s)}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {/* Stats bar */}
      <div className="text-sm text-muted-foreground">
        Showing {filtered.length} of {submissions.length} submissions
      </div>

      {/* Table */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            No submissions match your filters
          </div>
        ) : (
          filtered.map((submission) => (
            <motion.div
              key={submission.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-xl border border-white/8 overflow-hidden"
            >
              {/* Row header */}
              <button
                onClick={() =>
                  setExpandedSubmission(
                    expandedSubmission === submission.id ? null : submission.id
                  )
                }
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/3 transition-colors text-left"
              >
                <div className="grid grid-cols-4 gap-4 flex-1 text-sm">
                  <div>
                    <div className="text-xs text-muted-foreground mb-0.5">User</div>
                    <div className="font-medium truncate">{submission.profiles?.email || 'Unknown'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-0.5">Firm</div>
                    <div>{(submission.prop_firms as any)?.name || '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-0.5">Account</div>
                    <div className="font-mono text-xs">{submission.account_number}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-0.5">Submitted</div>
                    <div>{formatDate(submission.created_at)}</div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-muted-foreground ml-4 transition-transform ${
                    expandedSubmission === submission.id ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Expanded phases */}
              {expandedSubmission === submission.id && (
                <div className="border-t border-border px-5 py-4 space-y-4">
                  {submission.notes && (
                    <div className="text-sm text-muted-foreground bg-white/3 rounded-lg px-3 py-2 border border-white/5">
                      <span className="text-xs font-medium text-foreground">Notes: </span>
                      {submission.notes}
                    </div>
                  )}

                  {(submission.phases || []).length === 0 ? (
                    <p className="text-sm text-muted-foreground">No phases yet.</p>
                  ) : (
                    (submission.phases || []).map((phase) => (
                      <div
                        key={phase.id}
                        className="flex items-center justify-between p-4 bg-white/3 rounded-lg border border-white/5"
                      >
                        <div className="flex items-center gap-4 text-sm">
                          <div>
                            <div className="font-medium">Phase {phase.phase_number}</div>
                            {phase.start_date && (
                              <div className="text-xs text-muted-foreground mt-0.5">
                                {formatDate(phase.start_date)} → {phase.end_date ? formatDate(phase.end_date) : '—'}
                              </div>
                            )}
                          </div>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full border ${getStatusColor(phase.status)}`}
                          >
                            {getStatusLabel(phase.status)}
                          </span>
                          {phase.amount && (
                            <span className="text-xs text-muted-foreground">${phase.amount}</span>
                          )}
                          {phase.payment_id && (
                            <span className="text-xs text-muted-foreground font-mono truncate max-w-32">
                              {phase.payment_id}
                            </span>
                          )}
                        </div>

                        {/* Status updater */}
                        <div className="flex items-center gap-2">
                          <select
                            defaultValue={phase.status}
                            disabled={updatingPhase === phase.id}
                            onChange={(e) => updatePhaseStatus(phase.id, e.target.value)}
                            className="text-xs px-2 py-1.5 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500/50 appearance-none disabled:opacity-50"
                          >
                            {PHASE_STATUSES.map((s) => (
                              <option key={s} value={s} className="bg-gray-900">
                                {getStatusLabel(s)}
                              </option>
                            ))}
                          </select>
                          {updatingPhase === phase.id && (
                            <div className="w-3 h-3 border border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
