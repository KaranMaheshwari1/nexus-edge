import { useLatestTasks } from '@/hooks/useQueries'
import { Spinner, EmptyState, SectionHeader } from '@/components/ui'
import { cn, formatLatency } from '@/lib/utils'
import { Activity, CheckCircle, XCircle, Cpu, Server } from 'lucide-react'
import type { TaskStatus } from '@/types'

const STATUS_STYLE: Record<TaskStatus, string> = {
  PENDING:    'text-gray-400 bg-gray-800',
  LOCAL:      'text-emerald-400 bg-emerald-900/30',
  OFFLOADED:  'text-brand-400 bg-brand-900/30',
  PROCESSING: 'text-amber-400 bg-amber-900/30',
  COMPLETED:  'text-emerald-400 bg-emerald-900/30',
  FAILED:     'text-red-400 bg-red-900/30',
}

export default function RecentTasksTable() {
  const { data: tasks, isLoading } = useLatestTasks(25)

  return (
    <div className="card">
      <SectionHeader title="Recent Tasks" sub="Latest 25 offloading decisions" />

      {isLoading ? (
        <div className="flex justify-center py-8"><Spinner /></div>
      ) : !tasks?.length ? (
        <EmptyState message="No tasks processed yet" icon={<Activity />} />
      ) : (
        <div className="overflow-x-auto -mx-4 px-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border text-left">
                {['#', 'Task', 'Decision', 'Node', 'Latency', 'Status'].map((h) => (
                  <th key={h} className="pb-2.5 text-xs text-gray-500 font-medium uppercase tracking-wider pr-4 last:pr-0">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {tasks.map((task) => (
                <tr key={task.id} className="hover:bg-surface-hover transition-colors group">
                  <td className="py-2.5 pr-4 font-mono text-gray-600 text-xs">#{task.id}</td>
                  <td className="py-2.5 pr-4 text-gray-200 font-medium max-w-[160px] truncate">
                    {task.taskName}
                  </td>
                  <td className="py-2.5 pr-4">
                    {task.offloadDecision?.startsWith('OFFLOADED') ? (
                      <span className="flex items-center gap-1 text-brand-400 text-xs">
                        <Server className="w-3 h-3" /> Offloaded
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-emerald-400 text-xs">
                        <Cpu className="w-3 h-3" /> Local
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-gray-400 text-xs max-w-[120px] truncate">
                    {task.assignedNodeUuid ? task.assignedNodeUuid.slice(0, 8) + '…' : '—'}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-gray-300 text-xs">
                    {task.actualLatencyMs ? formatLatency(task.actualLatencyMs) : '—'}
                  </td>
                  <td className="py-2.5">
                    <span className={cn('px-2 py-0.5 rounded text-xs font-medium', STATUS_STYLE[task.status])}>
                      {task.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
