import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function getPhaseProgress(startDate: string, endDate: string): number {
  const now = Date.now()
  const start = new Date(startDate).getTime()
  const end = new Date(endDate).getTime()
  const progress = (now - start) / (end - start)
  return Math.min(Math.max(progress, 0), 1)
}

export function getTimeRemaining(endDate: string): {
  days: number
  hours: number
  minutes: number
  seconds: number
  total: number
} {
  const total = new Date(endDate).getTime() - Date.now()
  if (total <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 }

  const seconds = Math.floor((total / 1000) % 60)
  const minutes = Math.floor((total / 1000 / 60) % 60)
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24)
  const days = Math.floor(total / (1000 * 60 * 60 * 24))

  return { days, hours, minutes, seconds, total }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'text-blue-400 bg-blue-400/10 border-blue-400/20'
    case 'passed':
      return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
    case 'failed':
      return 'text-red-400 bg-red-400/10 border-red-400/20'
    case 'expired':
      return 'text-orange-400 bg-orange-400/10 border-orange-400/20'
    case 'pending_payment':
      return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
    default:
      return 'text-gray-400 bg-gray-400/10 border-gray-400/20'
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case 'active': return 'Active'
    case 'passed': return 'Passed'
    case 'failed': return 'Failed'
    case 'expired': return 'Expired'
    case 'pending_payment': return 'Pending Payment'
    default: return status
  }
}
