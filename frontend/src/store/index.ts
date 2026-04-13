import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { EdgeNode, NodeMetricsMessage, TaskResponse, TaskStatistics } from '@/types'

// ─── Auth Store ────────────────────────────────────────────────
interface AuthStore {
  token: string | null
  username: string | null
  role: string | null
  setAuth: (token: string, username: string, role: string) => void
  clearAuth: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      token: null,
      username: null,
      role: null,
      setAuth: (token, username, role) => set({ token, username, role }),
      clearAuth: () => set({ token: null, username: null, role: null }),
      isAuthenticated: () => !!get().token,
    }),
    { name: 'nexus_auth' }
  )
)

// ─── Node Store ────────────────────────────────────────────────
interface NodeStore {
  nodes: EdgeNode[]
  liveMetrics: Map<string, NodeMetricsMessage>
  lastBroadcast: number | null
  setNodes: (nodes: EdgeNode[]) => void
  updateLiveMetrics: (metrics: NodeMetricsMessage[]) => void
  getNodeById: (uuid: string) => EdgeNode | undefined
}

export const useNodeStore = create<NodeStore>((set, get) => ({
  nodes: [],
  liveMetrics: new Map(),
  lastBroadcast: null,
  setNodes: (nodes) => set({ nodes }),
  updateLiveMetrics: (metrics) => {
    set((state) => {
      const updated = new Map(state.liveMetrics)
      metrics.forEach((m) => updated.set(m.uuid, m))
      return { liveMetrics: updated, lastBroadcast: Date.now() }
    })
  },
  getNodeById: (uuid) => get().nodes.find((n) => n.uuid === uuid),
}))

// ─── Task Store ────────────────────────────────────────────────
interface TaskStore {
  recentTasks: TaskResponse[]
  statistics: TaskStatistics | null
  latencyHistory: Array<{ time: string; value: number }>
  setRecentTasks: (tasks: TaskResponse[]) => void
  setStatistics: (stats: TaskStatistics) => void
  addLatencyPoint: (value: number) => void
  prependTask: (task: TaskResponse) => void
}

export const useTaskStore = create<TaskStore>((set) => ({
  recentTasks: [],
  statistics: null,
  latencyHistory: [],
  setRecentTasks: (tasks) => set({ recentTasks: tasks }),
  setStatistics: (statistics) => set({ statistics }),
  addLatencyPoint: (value) =>
    set((state) => {
      const now = new Date().toLocaleTimeString('en-US', { hour12: false })
      const history = [...state.latencyHistory, { time: now, value }].slice(-60)
      return { latencyHistory: history }
    }),
  prependTask: (task) =>
    set((state) => ({
      recentTasks: [task, ...state.recentTasks].slice(0, 50),
    })),
}))
