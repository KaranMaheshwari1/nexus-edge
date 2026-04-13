import { useTaskStore } from '@/store'
import { useTaskStatistics } from '@/hooks/useQueries'
import { StatCard, SectionHeader } from '@/components/ui'
import DeviceStatusGrid from '@/components/dashboard/DeviceStatusGrid'
import TaskFlowGraph from '@/components/graph/TaskFlowGraph'
import PerformanceChart from '@/components/charts/PerformanceChart'
import OffloadRatioChart from '@/components/charts/OffloadRatioChart'
import RecentTasksTable from '@/components/dashboard/RecentTasksTable'
import { Activity, Cpu, Server, Zap, Wifi } from 'lucide-react'

export default function DashboardPage() {
  const stats = useTaskStore((s) => s.statistics)
  useTaskStatistics()

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Nexus Edge Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Real-time distributed edge computing task offloader
        </p>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Tasks"
          value={stats?.totalTasks ?? '—'}
          sub="all time"
          icon={<Activity className="w-4 h-4" />}
          accent="text-gray-300"
        />
        <StatCard
          label="Offloaded"
          value={stats?.offloadedTasks ?? '—'}
          sub={stats ? `${(stats.offloadRatio * 100).toFixed(0)}% ratio` : undefined}
          icon={<Server className="w-4 h-4" />}
          accent="text-brand-400"
        />
        <StatCard
          label="Local"
          value={stats?.localTasks ?? '—'}
          sub="on-device"
          icon={<Cpu className="w-4 h-4" />}
          accent="text-emerald-400"
        />
        <StatCard
          label="Avg Latency"
          value={stats ? `${stats.avgLatencyMs.toFixed(1)}ms` : '—'}
          sub="response time"
          icon={<Wifi className="w-4 h-4" />}
          accent="text-amber-400"
        />
        <StatCard
          label="Completed"
          value={stats?.completedTasks ?? '—'}
          sub={stats?.failedTasks ? `${stats.failedTasks} failed` : 'no failures'}
          icon={<Zap className="w-4 h-4" />}
          accent="text-cyan-400"
        />
      </div>

      {/* Node Grid */}
      <DeviceStatusGrid />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <PerformanceChart />
        </div>
        <OffloadRatioChart />
      </div>

      {/* Network Graph + Task Table */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <TaskFlowGraph />
        <RecentTasksTable />
      </div>
    </div>
  )
}
