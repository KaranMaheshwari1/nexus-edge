import { useTaskStatistics } from '@/hooks/useQueries'
import { StatCard, SectionHeader } from '@/components/ui'
import RecentTasksTable from '@/components/dashboard/RecentTasksTable'
import PerformanceChart from '@/components/charts/PerformanceChart'
import OffloadRatioChart from '@/components/charts/OffloadRatioChart'
import { Activity, Server, Cpu, Zap, XCircle } from 'lucide-react'
import { useTaskStore } from '@/store'

export default function TasksPage() {
  const { isLoading } = useTaskStatistics()
  const stats = useTaskStore((s) => s.statistics)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Task Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">Monitor offloading decisions and performance metrics</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard label="Total Tasks"    value={stats?.totalTasks ?? '—'}     icon={<Activity className="w-4 h-4" />} accent="text-gray-300" />
        <StatCard label="Offloaded"      value={stats?.offloadedTasks ?? '—'} icon={<Server className="w-4 h-4" />}   accent="text-brand-400" />
        <StatCard label="Local"          value={stats?.localTasks ?? '—'}     icon={<Cpu className="w-4 h-4" />}      accent="text-emerald-400" />
        <StatCard label="Completed"      value={stats?.completedTasks ?? '—'} icon={<Zap className="w-4 h-4" />}      accent="text-cyan-400" />
        <StatCard label="Failed"         value={stats?.failedTasks ?? '—'}    icon={<XCircle className="w-4 h-4" />}  accent="text-red-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2"><PerformanceChart /></div>
        <OffloadRatioChart />
      </div>

      <RecentTasksTable />
    </div>
  )
}
