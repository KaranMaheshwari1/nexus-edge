import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine
} from 'recharts'
import { useTaskStore } from '@/store'
import { SectionHeader } from '@/components/ui'
import { Activity } from 'lucide-react'

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-card border border-surface-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-gray-400 mb-1 font-mono">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-mono">
          {p.name}: <span className="font-bold">{p.value?.toFixed(2)} ms</span>
        </p>
      ))}
    </div>
  )
}

export default function PerformanceChart() {
  const latencyHistory = useTaskStore((s) => s.latencyHistory)
  const statistics     = useTaskStore((s) => s.statistics)

  if (!latencyHistory.length) {
    return (
      <div className="card">
        <SectionHeader title="Latency Performance" sub="Real-time task latency over time" />
        <div className="flex items-center justify-center h-48 text-gray-600 gap-2">
          <Activity className="w-5 h-5 animate-pulse" />
          <span className="text-sm">Waiting for WebSocket data…</span>
        </div>
      </div>
    )
  }

  const avg = statistics?.avgLatencyMs ?? 0

  return (
    <div className="card">
      <SectionHeader
        title="Latency Performance"
        sub="Avg task latency over last 60 samples"
        action={
          <span className="text-xs font-mono text-brand-400 bg-brand-600/10 border border-brand-500/20 px-2 py-0.5 rounded-full">
            avg {avg.toFixed(1)} ms
          </span>
        }
      />

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={latencyHistory} margin={{ top: 4, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e2736" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}ms`}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => <span className="text-xs text-gray-400">{value}</span>}
          />
          {avg > 0 && (
            <ReferenceLine
              y={avg}
              stroke="#6366f1"
              strokeDasharray="4 2"
              strokeOpacity={0.6}
              label={{ value: 'avg', fill: '#818cf8', fontSize: 10, position: 'insideTopRight' }}
            />
          )}
          <Line
            type="monotone"
            dataKey="value"
            name="Avg Latency"
            stroke="#6366f1"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: '#818cf8', stroke: '#1e2736', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
