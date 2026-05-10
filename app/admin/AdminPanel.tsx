'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Shield, RefreshCw, Plus, X, Users, BarChart3, Building2 } from 'lucide-react'
import AdminSubmissionsTable from './components/AdminSubmissionsTable'
import type { Submission, PropFirm } from '@/types'

interface AdminPanelProps {
  initialSubmissions: Submission[]
  initialFirms: PropFirm[]
}

export default function AdminPanel({ initialSubmissions, initialFirms }: AdminPanelProps) {
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions)
  const [firms, setFirms] = useState<PropFirm[]>(initialFirms)
  const [activeTab, setActiveTab] = useState<'submissions' | 'firms'>('submissions')
  const [newFirmName, setNewFirmName] = useState('')
  const [addingFirm, setAddingFirm] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      const res = await fetch('/api/admin/data')
      if (res.ok) {
        const data = await res.json()
        setSubmissions(data.submissions)
        setFirms(data.firms)
      }
    } catch {
      toast.error('Failed to refresh')
    } finally {
      setRefreshing(false)
    }
  }

  const handleAddFirm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFirmName.trim()) return
    setAddingFirm(true)
    try {
      const res = await fetch('/api/admin/firms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newFirmName.trim() }),
      })
      if (!res.ok) throw new Error('Failed to add firm')
      const { firm } = await res.json()
      setFirms((prev) => [...prev, firm].sort((a, b) => a.name.localeCompare(b.name)))
      setNewFirmName('')
      toast.success(`Added "${firm.name}"`)
    } catch {
      toast.error('Failed to add firm')
    } finally {
      setAddingFirm(false)
    }
  }

  const handleDeleteFirm = async (firmId: number, firmName: string) => {
    if (!confirm(`Remove "${firmName}" from the list?`)) return
    try {
      const res = await fetch(`/api/admin/firms?id=${firmId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete firm')
      setFirms((prev) => prev.filter((f) => f.id !== firmId))
      toast.success(`Removed "${firmName}"`)
    } catch {
      toast.error('Failed to remove firm')
    }
  }

  const stats = {
    total: submissions.length,
    active: submissions.flatMap((s) => s.phases || []).filter((p) => p.status === 'active').length,
    passed: submissions.flatMap((s) => s.phases || []).filter((p) => p.status === 'passed').length,
    revenue: submissions
      .flatMap((s) => s.phases || [])
      .filter((p) => p.amount)
      .reduce((sum, p) => sum + (p.amount || 0), 0),
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-600/15 flex items-center justify-center">
            <Shield className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Manage submissions and platform settings</p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 glass border border-white/10 hover:border-white/20 rounded-xl text-sm transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Submissions', value: stats.total, icon: Users, color: 'text-blue-400' },
          { label: 'Active Phases', value: stats.active, icon: BarChart3, color: 'text-violet-400' },
          { label: 'Phases Passed', value: stats.passed, icon: Shield, color: 'text-emerald-400' },
          { label: 'Total Revenue', value: `$${stats.revenue.toFixed(0)}`, icon: BarChart3, color: 'text-yellow-400' },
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

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('submissions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'submissions'
              ? 'bg-blue-600 text-white'
              : 'glass border border-white/10 text-muted-foreground hover:text-foreground'
          }`}
        >
          <Users className="w-4 h-4" />
          Submissions ({submissions.length})
        </button>
        <button
          onClick={() => setActiveTab('firms')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'firms'
              ? 'bg-blue-600 text-white'
              : 'glass border border-white/10 text-muted-foreground hover:text-foreground'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Prop Firms ({firms.length})
        </button>
      </div>

      {activeTab === 'submissions' && (
        <AdminSubmissionsTable submissions={submissions} onRefresh={handleRefresh} />
      )}

      {activeTab === 'firms' && (
        <div className="space-y-4">
          <form onSubmit={handleAddFirm} className="flex gap-3">
            <input
              type="text"
              value={newFirmName}
              onChange={(e) => setNewFirmName(e.target.value)}
              placeholder="Add new prop firm (e.g. FTMO, MyFundedFX)"
              className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500/50 transition-all text-sm"
            />
            <button
              type="submit"
              disabled={addingFirm || !newFirmName.trim()}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white font-semibold rounded-xl transition-all text-sm"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </form>

          <div className="glass rounded-xl border border-white/8 divide-y divide-border overflow-hidden">
            {firms.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground text-sm">
                No prop firms yet. Add one above.
              </div>
            ) : (
              firms.map((firm) => (
                <div
                  key={firm.id}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-white/3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{firm.name}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteFirm(firm.id, firm.name)}
                    className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors group"
                  >
                    <X className="w-4 h-4 text-muted-foreground group-hover:text-red-400 transition-colors" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
