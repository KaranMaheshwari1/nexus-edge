import { useState } from 'react'
import { Send, CheckCircle, XCircle, Zap, Server, Cpu } from 'lucide-react'
import { useOffloadTask } from '@/hooks/useQueries'
import { Spinner } from '@/components/ui'
import { cn, formatLatency } from '@/lib/utils'
import type { OffloadDecision } from '@/types'

const PRESETS = [
  { name: 'Light Task',  instructions: 500,    data: 100_000,   latency: 200 },
  { name: 'Medium Task', instructions: 5_000,  data: 2_000_000, latency: 100 },
  { name: 'Heavy Task',  instructions: 50_000, data: 10_000_000,latency: 50  },
]

export default function OffloadTaskForm() {
  const [form, setForm] = useState({
    taskName: '',
    instructionCount: 1000,
    dataSizeBits: 500_000,
    requiredLatencyMs: 150,
  })
  const [result, setResult] = useState<OffloadDecision | null>(null)

  const { mutate, isPending } = useOffloadTask()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutate(form, {
      onSuccess: (decision) => setResult(decision),
    })
  }

  const applyPreset = (p: typeof PRESETS[0]) => {
    setForm((f) => ({
      ...f,
      instructionCount: p.instructions,
      dataSizeBits: p.data,
      requiredLatencyMs: p.latency,
    }))
    setResult(null)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Presets */}
      <div className="flex gap-2 flex-wrap">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => applyPreset(p)}
            className="btn btn-ghost text-xs"
          >
            {p.name}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <h2 className="text-base font-semibold text-gray-100">Submit Offload Task</h2>

        {/* Task Name */}
        <div>
          <label className="block text-xs text-gray-400 mb-1.5 font-medium">Task Name</label>
          <input
            type="text"
            required
            value={form.taskName}
            onChange={(e) => setForm((f) => ({ ...f, taskName: e.target.value }))}
            placeholder="e.g. image-processing-job-001"
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-colors font-mono"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Instruction Count */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">
              Instructions (MIPS)
            </label>
            <input
              type="number"
              required
              min={1}
              value={form.instructionCount}
              onChange={(e) => setForm((f) => ({ ...f, instructionCount: Number(e.target.value) }))}
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors font-mono"
            />
          </div>

          {/* Data Size */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">
              Data Size (bits)
            </label>
            <input
              type="number"
              required
              min={1}
              value={form.dataSizeBits}
              onChange={(e) => setForm((f) => ({ ...f, dataSizeBits: Number(e.target.value) }))}
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors font-mono"
            />
          </div>

          {/* Required Latency */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">
              Max Latency (ms)
            </label>
            <input
              type="number"
              required
              min={1}
              value={form.requiredLatencyMs}
              onChange={(e) => setForm((f) => ({ ...f, requiredLatencyMs: Number(e.target.value) }))}
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors font-mono"
            />
          </div>
        </div>

        <button type="submit" disabled={isPending} className="btn btn-primary w-full justify-center py-3">
          {isPending ? <Spinner size="sm" /> : <Send className="w-4 h-4" />}
          {isPending ? 'Processing GWO Algorithm…' : 'Run Offload Decision'}
        </button>
      </form>

      {/* Result Panel */}
      {result && (
        <div className={cn(
          'card border animate-slide-up',
          result.decision === 'OFFLOADED'
            ? 'border-brand-500/40 bg-brand-600/5'
            : 'border-emerald-500/40 bg-emerald-600/5'
        )}>
          <div className="flex items-center gap-3 mb-4">
            {result.decision === 'OFFLOADED'
              ? <Server className="w-5 h-5 text-brand-400" />
              : <Cpu className="w-5 h-5 text-emerald-400" />
            }
            <h3 className={cn(
              'font-semibold',
              result.decision === 'OFFLOADED' ? 'text-brand-300' : 'text-emerald-300'
            )}>
              Decision: {result.decision}
            </h3>
            {result.decision === 'OFFLOADED'
              ? <CheckCircle className="w-4 h-4 text-brand-400 ml-auto" />
              : <Zap className="w-4 h-4 text-emerald-400 ml-auto" />
            }
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-surface rounded-lg p-3 border border-surface-border">
              <p className="text-xs text-gray-500 mb-1">Target Node</p>
              <p className="font-mono font-medium text-gray-100">{result.selectedNodeName}</p>
            </div>
            <div className="bg-surface rounded-lg p-3 border border-surface-border">
              <p className="text-xs text-gray-500 mb-1">Predicted Latency</p>
              <p className="font-mono font-medium text-gray-100">{formatLatency(result.predictedLatencyMs)}</p>
            </div>
            <div className="bg-surface rounded-lg p-3 border border-surface-border">
              <p className="text-xs text-gray-500 mb-1">GWO Fitness Score</p>
              <p className="font-mono font-medium text-gray-100">{result.fitnessScore.toFixed(4)}</p>
            </div>
            <div className="bg-surface rounded-lg p-3 border border-surface-border">
              <p className="text-xs text-gray-500 mb-1">Task ID</p>
              <p className="font-mono font-medium text-gray-100">#{result.taskId}</p>
            </div>
          </div>

          <p className="text-xs text-gray-500 mt-3 italic">{result.reasoning}</p>
        </div>
      )}
    </div>
  )
}
