import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Network, Activity, Send, LogOut, Cpu, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store'

const NAV = [
  { to: '/',        label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/nodes',   label: 'Edge Nodes',   icon: Network },
  { to: '/tasks',   label: 'Tasks',        icon: Activity },
  { to: '/offload', label: 'Offload Task', icon: Send },
]

export default function Sidebar() {
  const { username, role, clearAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearAuth()
    localStorage.removeItem('nexus_token')
    navigate('/login')
  }

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-surface-card border-r border-surface-border shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-surface-border">
        <div className="w-8 h-8 rounded-lg bg-brand-600/20 border border-brand-500/30 flex items-center justify-center">
          <Zap className="w-4 h-4 text-brand-400" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none">Nexus Edge</p>
          <p className="text-[10px] text-gray-500 mt-0.5">Task Offloader</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-brand-600/20 text-brand-300 border border-brand-500/20'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-surface-hover'
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User Footer */}
      <div className="border-t border-surface-border px-4 py-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-brand-600/30 border border-brand-500/20 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-brand-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-200 truncate">{username}</p>
            <p className="text-[10px] text-gray-500">{role}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost w-full text-xs justify-center">
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </div>
    </aside>
  )
}
