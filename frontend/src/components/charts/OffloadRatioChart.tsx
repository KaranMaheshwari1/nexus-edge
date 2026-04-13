import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useTaskStore } from '@/store'
import { SectionHeader } from '@/components/ui'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444']

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-card border border-surface-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p style={{ color: payload[0].payload.color }} className="font-semibold">
        {payload[0].name}: {payload[0].value}
      </p>
    </div>
  )
}

export default function OffloadRatioChart() {
  const statistics = useTaskStore((s) => s.statistics)

  const data = statistics
    ? [
        { name: 'Offloaded', value: statistics.offloadedTasks, color: COLORS[0] },
        { name: 'Local',     value: statistics.localTasks,     color: COLORS[1] },
        { name: 'Failed',    value: statistics.failedTasks,    color: COLORS[3] },
      ].filter((d) => d.value > 0)
    : []

  if (!data.length) {
    return (
      <div className="card">
        <SectionHeader title="Offload Distribution" sub="Local vs offloaded task breakdown" />
        <div className="flex items-center justify-center h-44 text-gray-600 text-sm">
          No task data yet
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <SectionHeader
        title="Offload Distribution"
        sub={`${((statistics?.offloadRatio ?? 0) * 100).toFixed(1)}% offload rate`}
      />
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
            isAnimationActive={false}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => <span className="text-xs text-gray-400">{value}</span>}
            iconSize={8}
            iconType="circle"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
