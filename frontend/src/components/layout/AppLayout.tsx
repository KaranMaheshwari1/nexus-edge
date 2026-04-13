import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { useOffloadWebSocket } from '@/hooks/useOffloadWebSocket'
import { useNodes, useTaskStatistics } from '@/hooks/useQueries'
import WsStatusIndicator from '@/components/ui/WsStatusIndicator'

export default function AppLayout() {
  useOffloadWebSocket()
  useNodes()
  useTaskStatistics()

  return (
    <div className="flex min-h-screen bg-surface bg-grid-pattern">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-auto">
        {/* Top bar */}
        <header className="sticky top-0 z-10 flex items-center justify-end px-6 py-2.5 border-b border-surface-border bg-surface-card/80 backdrop-blur-sm">
          <WsStatusIndicator />
        </header>
        <main className="flex-1 p-6">
          <div className="max-w-screen-2xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
