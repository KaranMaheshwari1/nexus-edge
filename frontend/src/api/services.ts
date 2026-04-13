import apiClient from './client'
import type {
  EdgeNode, CreateNodeRequest,
  TaskResponse, TaskRequest, OffloadDecision, TaskStatistics,
  AuthResponse, LoginRequest,
} from '@/types'

// ─── Node API ──────────────────────────────────────────────────
export const nodeApi = {
  getAll: async (): Promise<EdgeNode[]> => {
    const res = await apiClient.get<EdgeNode[]>('/nodes')
    return res.data
  },

  getOnline: async (): Promise<EdgeNode[]> => {
    const res = await apiClient.get<EdgeNode[]>('/nodes/online')
    return res.data
  },

  getById: async (uuid: string): Promise<EdgeNode> => {
    const res = await apiClient.get<EdgeNode>(`/nodes/${uuid}`)
    return res.data
  },

  create: async (request: CreateNodeRequest): Promise<EdgeNode> => {
    const res = await apiClient.post<EdgeNode>('/nodes', request)
    return res.data
  },

  delete: async (uuid: string): Promise<void> => {
    await apiClient.delete(`/nodes/${uuid}`)
  },

  updateMetrics: async (uuid: string, metrics: Partial<EdgeNode>): Promise<EdgeNode> => {
    const res = await apiClient.patch<EdgeNode>(`/nodes/${uuid}/metrics`, metrics)
    return res.data
  },
}

// ─── Task API ─────────────────────────────────────────────────
export const taskApi = {
  offload: async (request: TaskRequest): Promise<OffloadDecision> => {
    const res = await apiClient.post<OffloadDecision>('/tasks/offload', request)
    return res.data
  },

  getLatest: async (limit = 20): Promise<TaskResponse[]> => {
    const res = await apiClient.get<TaskResponse[]>(`/tasks/latest?limit=${limit}`)
    return res.data
  },

  getById: async (id: number): Promise<TaskResponse> => {
    const res = await apiClient.get<TaskResponse>(`/tasks/${id}`)
    return res.data
  },

  getStatistics: async (): Promise<TaskStatistics> => {
    const res = await apiClient.get<TaskStatistics>('/tasks/statistics')
    return res.data
  },
}

// ─── Auth API ─────────────────────────────────────────────────
export const authApi = {
  login: async (request: LoginRequest): Promise<AuthResponse> => {
     console.log('Full URL:', apiClient.defaults.baseURL + '/auth/login')
    const res = await apiClient.post<AuthResponse>('/auth/login', request)
    console.log('Full URL:', apiClient.defaults.baseURL + '/auth/login')
    return res.data
  },

  register: async (request: { username: string; password: string; email: string }): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/register', request)
    return res.data
  },
}
