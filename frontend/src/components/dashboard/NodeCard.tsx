import { Server, Cpu, MemoryStick, Wifi, List } from 'lucide-react'
import { StatusBadge, ProgressBar } from '@/components/ui'
import { cn, formatBytes, formatLatency, memUsagePercent } from '@/lib/utils'
import { useNodeStore } from '@/store'
import type { EdgeNode } from '@/types'

interface NodeCardProps {
  node: EdgeNode
  onClick?: () => void
}

export default function NodeCard({ node, onClick }: NodeCardProps) {
  const liveMetrics = useNodeStore((s) => s.liveMetrics.get(node.uuid))

  // Prefer live WebSocket metrics over REST data
  const cpu    = liveMetrics?.cpuUsagePercent ?? node.cpuUsagePercent
  const memAvail = liveMetrics?.availableMemoryMb ?? node.availableMemoryMb
  const latency  = liveMetrics?.latencyMs ?? node.latencyMs
  const queue    = liveMetrics?.queueLength ?? node.currentQueueLength
  const status   = liveMetrics?.status ?? node.status
  const memPct   = memUsagePercent(memAvail, node.totalMemoryMb)

  return (
    <div
      className={cn(
        'card cursor-pointer hover:border-brand-500/40 hover:bg-surface-hover transition-all duration-200 group animate-slide-up',
        status === 'OFFLINE' && 'opacity-60'
      )}
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-600/10 border border-brand-500/20 flex items-center justify-center group-hover:border-brand-500/40 transition-colors">
            <Server className="w-4 h-4 text-brand-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-100 leading-none">{node.nodeName}</p>
            <p className="text-[10px] text-gray-500 mt-0.5 font-mono">{node.region}</p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Metrics Grid */}
      <div className="space-y-2.5">
        {/* CPU */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="flex items-center gap-1 text-gray-500">
              <Cpu className="w-3 h-3" /> CPU
            </span>
            <span className="font-mono text-gray-300">{cpu.toFixed(1)}%</span>
          </div>
          <ProgressBar value={cpu} />
        </div>

        {/* Memory */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="flex items-center gap-1 text-gray-500">
              <MemoryStick className="w-3 h-3" /> MEM
            </span>
            <span className="font-mono text-gray-300">{formatBytes(memAvail)} free</span>
          </div>
          <ProgressBar value={memPct} />
        </div>

        {/* Bottom row: Latency + Queue */}
        <div className="flex items-center justify-between pt-1 border-t border-surface-border">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Wifi className="w-3 h-3" />
            <span className="font-mono text-gray-300">{formatLatency(latency)}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <List className="w-3 h-3" />
            <span className="font-mono text-gray-300">{queue} queued</span>
          </div>
          <div className="text-[10px] text-gray-600 font-mono">
            {(node.computationalCapacityMips / 1000).toFixed(0)}K MIPS
          </div>
        </div>
      </div>
    </div>
  )
}
