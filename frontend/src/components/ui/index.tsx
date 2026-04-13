import { cn } from '@/lib/utils'
import type { NodeStatus } from '@/types'

// ─── Badge ─────────────────────────────────────────────────────
interface BadgeProps { status: NodeStatus; className?: string }
export function StatusBadge({ status, className }: BadgeProps) {
  const map: Record<NodeStatus, string> = {
    ONLINE:      'badge-online',
    OFFLINE:     'badge-offline',
    DEGRADED:    'badge-degraded',
    MAINTENANCE: 'badge-maintenance',
  }
  const dot: Record<NodeStatus, string> = {
    ONLINE:      'bg-emerald-400',
    OFFLINE:     'bg-red-400',
    DEGRADED:    'bg-amber-400',
    MAINTENANCE: 'bg-blue-400',
  }
  return (
    <span className={cn('badge', map[status], className)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', dot[status], status === 'ONLINE' && 'animate-pulse')} />
      {status}
    </span>
  )
}

// ─── Progress Bar ──────────────────────────────────────────────
interface ProgressProps { value: number; className?: string; colorClass?: string }
export function ProgressBar({ value, className, colorClass }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value))
  const auto = clamped >= 90 ? 'bg-red-500' : clamped >= 75 ? 'bg-amber-500' : clamped >= 50 ? 'bg-yellow-400' : 'bg-emerald-500'
  return (
    <div className={cn('progress-bar', className)}>
      <div
        className={cn('progress-fill', colorClass ?? auto)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

// ─── Spinner ───────────────────────────────────────────────────
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }[size]
  return (
    <svg className={cn('animate-spin text-brand-400', s)} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

// ─── Stat Card ─────────────────────────────────────────────────
interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  icon?: React.ReactNode
  accent?: string
  className?: string
}
export function StatCard({ label, value, sub, icon, accent = 'text-brand-400', className }: StatCardProps) {
  return (
    <div className={cn('stat-card', className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500 uppercase tracking-widest font-medium">{label}</span>
        {icon && <span className={cn('opacity-70', accent)}>{icon}</span>}
      </div>
      <p className={cn('text-2xl font-bold font-mono mt-1', accent)}>{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  )
}

// ─── Empty State ───────────────────────────────────────────────
export function EmptyState({ message, icon }: { message: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500">
      {icon && <div className="opacity-40 text-5xl">{icon}</div>}
      <p className="text-sm">{message}</p>
    </div>
  )
}

// ─── Section Header ────────────────────────────────────────────
export function SectionHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-base font-semibold text-gray-100">{title}</h2>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
      {action}
    </div>
  )
}
