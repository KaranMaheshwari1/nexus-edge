import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatBytes(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`
  return `${mb} MB`
}

export function formatLatency(ms: number): string {
  if (ms < 1) return `${(ms * 1000).toFixed(0)} µs`
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`
  return `${ms.toFixed(1)} ms`
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export function cpuColor(percent: number): string {
  if (percent >= 90) return 'bg-red-500'
  if (percent >= 75) return 'bg-amber-500'
  if (percent >= 50) return 'bg-yellow-500'
  return 'bg-emerald-500'
}

export function memUsagePercent(available: number, total: number): number {
  if (total === 0) return 0
  return Math.round(((total - available) / total) * 100)
}

export function statusColor(status: string): string {
  switch (status) {
    case 'ONLINE': return 'text-emerald-400'
    case 'OFFLINE': return 'text-red-400'
    case 'DEGRADED': return 'text-amber-400'
    case 'MAINTENANCE': return 'text-blue-400'
    default: return 'text-gray-400'
  }
}

export function nodeGraphColor(status: string, cpuUsage: number): string {
  if (status === 'OFFLINE') return '#ef4444'
  if (status === 'DEGRADED') return '#f59e0b'
  if (cpuUsage >= 80) return '#f97316'
  return '#6366f1'
}
