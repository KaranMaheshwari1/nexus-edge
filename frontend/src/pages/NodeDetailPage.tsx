import { useParams, useNavigate } from 'react-router-dom'
import { useNode } from '@/hooks/useQueries'
import { useNodeStore } from '@/store'
import { StatusBadge, ProgressBar, Spinner, SectionHeader } from '@/components/ui'
import { formatBytes, formatLatency, memUsagePercent } from '@/lib/utils'
import { ArrowLeft, Server, Cpu, MemoryStick, Wifi, List, Activity, Globe } from 'lucide-react'

export default function NodeDetailPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const navigate = useNavigate()
  const { data: node, isLoading } = useNode(uuid ?? '')
  const live = useNodeStore((s) => s.liveMetrics.get(uuid ?? ''))

  if (isLoading) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>
  }
  if (!node) {
    return (
      <div className="text-center py-20 text-gray-500">
        <Server className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p>Node not found</p>
      </div>
    )
  }

  const cpu      = live?.cpuUsagePercent  ?? node.cpuUsagePercent
  const memAvail = live?.availableMemoryMb ?? node.availableMemoryMb
  const latency  = live?.latencyMs        ?? node.latencyMs
  const queue    = live?.queueLength      ?? node.currentQueueLength
  const status   = live?.status           ?? node.status
  const memPct   = memUsagePercent(memAvail, node.totalMemoryMb)

  return (
    <div className="space-y-6">
      {/* Back */}
      <button onClick={() => navigate('/nodes')} className="btn btn-ghost text-xs">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Nodes
      </button>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center">
            <Server className="w-6 h-6 text-brand-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{node.nodeName}</h1>
            <p className="text-sm text-gray-500 font-mono mt-0.5">{node.ipAddress} · {node.region}</p>
          </div>
        </div>
        <StatusBadge status={status} className="text-sm px-3 py-1" />
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'CPU Usage',    value: `${cpu.toFixed(1)}%`,        sub: `${node.cpuCapacity} cores`,            icon: <Cpu className="w-4 h-4" />,      pct: cpu     },
          { label: 'Memory Used',  value: formatBytes(memAvail) + ' free', sub: `of ${formatBytes(node.totalMemoryMb)}`, icon: <MemoryStick className="w-4 h-4" />, pct: memPct  },
          { label: 'Latency',      value: formatLatency(latency),      sub: 'current RTT',                          icon: <Wifi className="w-4 h-4" />,      pct: null    },
          { label: 'Queue Depth',  value: String(queue),               sub: 'pending tasks',                        icon: <List className="w-4 h-4" />,      pct: null    },
        ].map(({ label, value, sub, icon, pct }) => (
          <div key={label} className="card">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
              <span className="text-brand-400">{icon}</span>
              <span className="uppercase tracking-wider font-medium">{label}</span>
            </div>
            <p className="text-xl font-bold font-mono text-gray-100">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
            {pct !== null && (
              <div className="mt-3">
                <ProgressBar value={pct} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Specs */}
      <div className="card">
        <SectionHeader title="Node Specifications" sub="Static hardware configuration" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: 'Node UUID',        value: node.uuid,                           icon: <Activity className="w-3.5 h-3.5" /> },
            { label: 'Region',           value: node.region,                         icon: <Globe className="w-3.5 h-3.5" />    },
            { label: 'IP Address',       value: node.ipAddress,                      icon: <Wifi className="w-3.5 h-3.5" />     },
            { label: 'CPU Cores',        value: `${node.cpuCapacity} cores`,         icon: <Cpu className="w-3.5 h-3.5" />      },
            { label: 'Total Memory',     value: formatBytes(node.totalMemoryMb),     icon: <MemoryStick className="w-3.5 h-3.5" /> },
            { label: 'Compute Capacity', value: `${(node.computationalCapacityMips / 1000).toFixed(0)}K MIPS`, icon: <Server className="w-3.5 h-3.5" /> },
            { label: 'Bandwidth',        value: `${node.bandwidthMbps} Mbps`,        icon: <Activity className="w-3.5 h-3.5" /> },
            { label: 'Last Updated',     value: new Date(node.updatedAt).toLocaleString(), icon: <Activity className="w-3.5 h-3.5" /> },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-surface rounded-lg p-3 border border-surface-border">
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                <span className="text-brand-400">{icon}</span>
                {label}
              </div>
              <p className="text-sm font-mono text-gray-100 break-all">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
