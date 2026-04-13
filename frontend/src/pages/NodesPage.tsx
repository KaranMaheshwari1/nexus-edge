import { useState } from 'react'
import { useNodes, useDeleteNode, useCreateNode } from '@/hooks/useQueries'
import { StatusBadge, Spinner, EmptyState, SectionHeader } from '@/components/ui'
import { cn, formatBytes, formatLatency, memUsagePercent } from '@/lib/utils'
import { useNodeStore } from '@/store'
import { Plus, Trash2, Network, RefreshCw } from 'lucide-react'
import type { CreateNodeRequest } from '@/types'

const BLANK: CreateNodeRequest = {
  nodeName: '', cpuCapacity: 8, totalMemoryMb: 16384,
  bandwidthMbps: 1000, computationalCapacityMips: 8000,
  region: 'us-east-1', ipAddress: '',
}

export default function NodesPage() {
  const { data: nodes, isLoading, refetch, isFetching } = useNodes()
  const { mutate: deleteNode } = useDeleteNode()
  const { mutate: createNode, isPending: creating } = useCreateNode()
  const liveMetrics = useNodeStore((s) => s.liveMetrics)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<CreateNodeRequest>(BLANK)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    createNode(form, { onSuccess: () => { setShowForm(false); setForm(BLANK) } })
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Edge Nodes"
        sub="Manage and monitor all registered edge servers"
        action={
          <div className="flex gap-2">
            <button onClick={() => refetch()} disabled={isFetching} className="btn btn-ghost text-xs">
              <RefreshCw className={cn('w-3.5 h-3.5', isFetching && 'animate-spin')} />
              Refresh
            </button>
            <button onClick={() => setShowForm(true)} className="btn btn-primary text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Node
            </button>
          </div>
        }
      />

      {/* Add Node Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-card border border-surface-border rounded-xl w-full max-w-lg p-6 animate-slide-up">
            <h3 className="text-base font-semibold text-gray-100 mb-4">Register Edge Node</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              {[
                { key: 'nodeName', label: 'Node Name', type: 'text', required: true },
                { key: 'ipAddress', label: 'IP Address', type: 'text', required: true },
                { key: 'region', label: 'Region', type: 'text', required: true },
                { key: 'cpuCapacity', label: 'CPU Cores', type: 'number', required: true },
                { key: 'totalMemoryMb', label: 'Memory (MB)', type: 'number', required: true },
                { key: 'bandwidthMbps', label: 'Bandwidth (Mbps)', type: 'number', required: true },
                { key: 'computationalCapacityMips', label: 'Capacity (MIPS)', type: 'number', required: true },
              ].map(({ key, label, type, required }) => (
                <div key={key}>
                  <label className="block text-xs text-gray-400 mb-1">{label}</label>
                  <input
                    type={type}
                    required={required}
                    value={(form as any)[key]}
                    onChange={(e) => setForm((f) => ({
                      ...f,
                      [key]: type === 'number' ? Number(e.target.value) : e.target.value,
                    }))}
                    className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand-500 font-mono"
                  />
                </div>
              ))}
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={creating} className="btn btn-primary flex-1 justify-center">
                  {creating ? <Spinner size="sm" /> : <Plus className="w-4 h-4" />}
                  Register
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost flex-1 justify-center">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      ) : !nodes?.length ? (
        <EmptyState message="No edge nodes registered yet" icon={<Network />} />
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-surface-border">
              <tr>
                {['Node', 'Region', 'Status', 'CPU', 'Memory', 'Latency', 'Bandwidth', 'Queue', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {nodes.map((node) => {
                const live = liveMetrics.get(node.uuid)
                const cpu = live?.cpuUsagePercent ?? node.cpuUsagePercent
                const memAvail = live?.availableMemoryMb ?? node.availableMemoryMb
                const latency = live?.latencyMs ?? node.latencyMs
                const status = live?.status ?? node.status
                const memPct = memUsagePercent(memAvail, node.totalMemoryMb)
                return (
                  <tr key={node.uuid} className="hover:bg-surface-hover transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-100">{node.nodeName}</p>
                        <p className="text-[10px] text-gray-600 font-mono">{node.ipAddress}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs font-mono">{node.region}</td>
                    <td className="px-4 py-3"><StatusBadge status={status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-surface-border rounded-full overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all', cpu >= 90 ? 'bg-red-500' : cpu >= 75 ? 'bg-amber-500' : 'bg-emerald-500')}
                            style={{ width: `${cpu}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-gray-300">{cpu.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-surface-border rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${memPct}%` }} />
                        </div>
                        <span className="text-xs font-mono text-gray-300">{formatBytes(memAvail)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-300">{formatLatency(latency)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-400">{node.bandwidthMbps} Mbps</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-400">{live?.queueLength ?? node.currentQueueLength}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deleteNode(node.uuid)}
                        className="p-1.5 rounded hover:bg-red-900/30 text-gray-600 hover:text-red-400 transition-colors"
                        title="Delete node"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
