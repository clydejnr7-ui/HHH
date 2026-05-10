'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { X, Plus, ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { PropFirm } from '@/types'

interface NewSubmissionModalProps {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export default function NewSubmissionModal({ open, onClose, onCreated }: NewSubmissionModalProps) {
  const [firms, setFirms] = useState<PropFirm[]>([])
  const [firmId, setFirmId] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('prop_firms')
      .select('*')
      .order('name')
      .then(({ data }) => {
        if (data) setFirms(data)
      })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!firmId) { toast.error('Please select a prop firm'); return }
    if (!accountNumber.trim()) { toast.error('Account number is required'); return }

    setLoading(true)

    try {
      const res = await fetch('/api/submissions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firmId: parseInt(firmId),
          accountNumber: accountNumber.trim(),
          notes: notes.trim() || null,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create submission')
      }

      toast.success('Submission created! Proceed to payment to start your challenge.')
      onCreated()
      onClose()
      setFirmId('')
      setAccountNumber('')
      setNotes('')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-lg glass-strong rounded-2xl border border-white/12 shadow-2xl">
              <div className="flex items-center justify-between p-6 border-b border-border">
                <div>
                  <h2 className="font-semibold text-lg">New Prop Firm Account</h2>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Submit your account to start the challenge process
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium mb-2">Prop Firm</label>
                  <div className="relative">
                    <select
                      value={firmId}
                      onChange={(e) => setFirmId(e.target.value)}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500/50 transition-all text-sm appearance-none pr-10"
                    >
                      <option value="" className="bg-gray-900">Select a firm...</option>
                      {firms.map((f) => (
                        <option key={f.id} value={f.id} className="bg-gray-900">
                          {f.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Account Number</label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    required
                    placeholder="e.g. FTMO-12345678"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-muted-foreground/50 text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    No passwords or login credentials — only the account ID
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Notes <span className="text-muted-foreground">(optional)</span>
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any special instructions or information..."
                    rows={3}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-muted-foreground/50 text-sm resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-3 glass border border-white/10 hover:border-white/20 rounded-xl text-sm font-medium transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white font-semibold rounded-xl transition-all duration-200"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Submit Account
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
