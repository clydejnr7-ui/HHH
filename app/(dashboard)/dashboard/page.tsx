'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, TrendingUp, Clock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import NewSubmissionModal from './components/NewSubmissionModal'
import PhaseCard from './components/PhaseCard'
import type { Submission } from '@/types'

export default function DashboardPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const loadSubmissions = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('submissions')
      .select(`
        *,
        prop_firms(id, name),
        phases(*)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      toast.error('Failed to load submissions')
      return
    }

    // Sort phases within each submission
    const sorted = (data || []).map((s) => ({
      ...s,
      phases: (s.phases || []).sort(
        (a: any, b: any) => a.phase_number - b.phase_number
      ),
    }))

    setSubmissions(sorted)
    setLoading(false)
  }

  useEffect(() => {
    loadSubmissions()
  }, [])

  // Stats
  const stats = {
    total: submissions.length,
    active: submissions.flatMap((s) => s.phases || []).filter((p) => p.status === 'active').length,
    passed: submissions.flatMap((s) => s.phases || []).filter((p) => p.status === 'passed').length,
    pending: submissions.flatMap((s) => s.phases || []).filter((p) => p.status === 'pending_payment').length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          <span className="text-muted-foreground text-sm">Loading your submissions...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Track your prop firm challenge progress
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadSubmissions}
            className="p-2.5 glass border border-white/10 hover:border-white/20 rounded-xl transition-all"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            New Account
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Submissions', value: stats.total, icon: TrendingUp, color: 'text-blue-400' },
          { label: 'Active Phases', value: stats.active, icon: Clock, color: 'text-violet-400' },
          { label: 'Phases Passed', value: stats.passed, icon: CheckCircle, color: 'text-emerald-400' },
          { label: 'Pending Payment', value: stats.pending, icon: AlertCircle, color: 'text-yellow-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass rounded-xl p-4 border border-white/8">
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`w-4 h-4 ${color}`} />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
            <div className="text-2xl font-bold">{value}</div>
          </div>
        ))}
      </div>

      {/* Submissions */}
      {submissions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-24"
        >
          <div className="text-6xl mb-4">🐇</div>
          <h3 className="text-xl font-semibold mb-2">No submissions yet</h3>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            Submit your first prop firm account to start the challenge process.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all"
          >
            <Plus className="w-4 h-4" />
            New Prop Firm Account
          </button>
        </motion.div>
      ) : (
        <div className="space-y-8">
          {submissions.map((submission) => (
            <motion.div
              key={submission.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl border border-white/8 overflow-hidden"
            >
              {/* Submission header */}
              <div className="px-6 py-4 border-b border-border bg-white/2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">
                      {(submission.prop_firms as any)?.name || 'Unknown Firm'}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Account #{submission.account_number}
                      {submission.notes && ` · ${submission.notes}`}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(submission.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Phases */}
              <div className="p-6 space-y-4">
                {submission.phases && submission.phases.length > 0 ? (
                  submission.phases.map((phase: any) => (
                    <PhaseCard
                      key={phase.id}
                      phase={phase}
                      submissionId={submission.id}
                      firmName={(submission.prop_firms as any)?.name || ''}
                      accountNumber={submission.account_number}
                    />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground py-2">No phases yet.</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <NewSubmissionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={loadSubmissions}
      />
    </div>
  )
}
