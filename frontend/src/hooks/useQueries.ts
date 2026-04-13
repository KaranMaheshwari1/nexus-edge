import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { nodeApi, taskApi, authApi } from '@/api/services'
import { useNodeStore, useAuthStore, useTaskStore } from '@/store'
import type { CreateNodeRequest, TaskRequest, LoginRequest } from '@/types'

// ─── Node Queries ──────────────────────────────────────────────
export function useNodes() {
  const setNodes = useNodeStore((s) => s.setNodes)
  return useQuery({
    queryKey: ['nodes'],
    queryFn: async () => {
      const nodes = await nodeApi.getAll()
      setNodes(nodes)
      return nodes
    },
    refetchInterval: 30_000,
  })
}

export function useNode(uuid: string) {
  return useQuery({
    queryKey: ['nodes', uuid],
    queryFn: () => nodeApi.getById(uuid),
    enabled: !!uuid,
  })
}

export function useCreateNode() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateNodeRequest) => nodeApi.create(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['nodes'] }),
  })
}

export function useDeleteNode() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (uuid: string) => nodeApi.delete(uuid),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['nodes'] }),
  })
}

// ─── Task Queries ─────────────────────────────────────────────
export function useLatestTasks(limit = 20) {
  const setTasks = useTaskStore((s) => s.setRecentTasks)
  return useQuery({
    queryKey: ['tasks', 'latest', limit],
    queryFn: async () => {
      const tasks = await taskApi.getLatest(limit)
      setTasks(tasks)
      return tasks
    },
    refetchInterval: 10_000,
  })
}

export function useTaskStatistics() {
  const setStats = useTaskStore((s) => s.setStatistics)
  return useQuery({
    queryKey: ['tasks', 'statistics'],
    queryFn: async () => {
      const stats = await taskApi.getStatistics()
      setStats(stats)
      return stats
    },
    refetchInterval: 5_000,
  })
}

export function useOffloadTask() {
  const queryClient = useQueryClient()
  const prependTask = useTaskStore((s) => s.prependTask)
  return useMutation({
    mutationFn: (request: TaskRequest) => taskApi.offload(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

// ─── Auth Mutations ───────────────────────────────────────────
export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth)
  return useMutation({
    mutationFn: (request: LoginRequest) => authApi.login(request),
    onSuccess: (data) => {
      setAuth(data.accessToken, data.username, data.role)
      localStorage.setItem('nexus_token', data.accessToken)
    },
  })
}
