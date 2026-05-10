'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import ReactConfetti from 'react-confetti'
import { getPhaseProgress, getTimeRemaining } from '@/lib/utils'
import type { Phase } from '@/types'

interface RabbitTimelineProps {
  phase: Phase
  onExpired?: (phaseId: string) => void
}

export default function RabbitTimeline({ phase, onExpired }: RabbitTimelineProps) {
  const [progress, setProgress] = useState(0)
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 })
  const [showConfetti, setShowConfetti] = useState(false)
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 })
  const hasExpiredRef = useRef(false)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight })
  }, [])

  useEffect(() => {
    if (phase.status === 'passed') {
      setProgress(1)
      setShowConfetti(true)
      const timer = setTimeout(() => setShowConfetti(false), 6000)
      return () => clearTimeout(timer)
    }

    if (phase.status === 'failed' || phase.status === 'expired') {
      setProgress(phase.start_date && phase.end_date ? getPhaseProgress(phase.start_date, phase.end_date) : 0)
      return
    }

    if (phase.status !== 'active' || !phase.start_date || !phase.end_date) return

    const update = () => {
      const p = getPhaseProgress(phase.start_date!, phase.end_date!)
      const t = getTimeRemaining(phase.end_date!)
      setProgress(p)
      setTimeLeft(t)

      if (p >= 1 && !hasExpiredRef.current) {
        hasExpiredRef.current = true
        onExpired?.(phase.id)
      }
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [phase, onExpired])

  const rabbitLeft = Math.min(Math.max(progress * 100, 0), 96)

  const isTerminal = phase.status === 'passed' || phase.status === 'failed' || phase.status === 'expired'

  return (
    <div className="space-y-3">
      {showConfetti && (
        <ReactConfetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={300}
          colors={['#60a5fa', '#34d399', '#a78bfa', '#f9a8d4', '#fbbf24']}
        />
      )}

      {/* Track */}
      <div
        ref={trackRef}
        className="relative h-12 rounded-full overflow-visible bg-white/5 border border-white/10"
      >
        {/* Progress fill */}
        <div
          className="absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-linear"
          style={{
            width: `${progress * 100}%`,
            background:
              phase.status === 'passed'
                ? 'linear-gradient(90deg, #059669, #34d399)'
                : phase.status === 'failed' || phase.status === 'expired'
                ? 'linear-gradient(90deg, #991b1b, #ef4444)'
                : 'linear-gradient(90deg, #1d4ed8, #2563eb, #0891b2)',
          }}
        />

        {/* Shimmer on active */}
        {phase.status === 'active' && (
          <div
            className="absolute top-0 left-0 h-full rounded-full shimmer pointer-events-none"
            style={{ width: `${progress * 100}%` }}
          />
        )}

        {/* Rabbit */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 text-2xl pointer-events-none select-none"
          style={{ left: `${rabbitLeft}%` }}
          animate={
            phase.status === 'active'
              ? { y: [-2, 2, -2], rotate: [0, 2, -2, 0] }
              : phase.status === 'passed'
              ? { scale: [1, 1.3, 1] }
              : {}
          }
          transition={
            phase.status === 'active'
              ? { duration: 0.6, repeat: Infinity, ease: 'easeInOut' }
              : phase.status === 'passed'
              ? { duration: 0.5, repeat: 3 }
              : {}
          }
        >
          {phase.status === 'failed' || phase.status === 'expired' ? '💀' : '🐇'}
        </motion.div>

        {/* Finish line */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xl pointer-events-none">
          {phase.status === 'passed' ? '🏆' : '🏁'}
        </div>

        {/* Failed / expired overlay */}
        {(phase.status === 'failed' || phase.status === 'expired') && (
          <div className="absolute inset-0 rounded-full flex items-center justify-center bg-red-900/20">
            <span className="text-red-400 font-semibold text-sm">
              {phase.status === 'failed' ? 'Phase Failed' : 'Expired'}
            </span>
          </div>
        )}
      </div>

      {/* Labels */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Start</span>

        {phase.status === 'active' && timeLeft.total > 0 && (
          <div className="flex items-center gap-1 font-mono">
            <div className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400">
              {timeLeft.days}d {String(timeLeft.hours).padStart(2, '0')}h{' '}
              {String(timeLeft.minutes).padStart(2, '0')}m{' '}
              {String(timeLeft.seconds).padStart(2, '0')}s
            </div>
            <span className="text-muted-foreground">remaining</span>
          </div>
        )}

        {phase.status === 'passed' && (
          <span className="text-emerald-400 font-medium">Phase Passed!</span>
        )}

        {(phase.status === 'failed' || phase.status === 'expired') && (
          <span className="text-red-400 font-medium capitalize">{phase.status}</span>
        )}

        <span>Finish</span>
      </div>

      {/* Progress percentage */}
      <div className="text-center">
        <span className="text-xs text-muted-foreground">
          {Math.round(progress * 100)}% complete
          {phase.status === 'active' && ` · Day ${Math.ceil(progress * 7)} of 7`}
        </span>
      </div>
    </div>
  )
}
