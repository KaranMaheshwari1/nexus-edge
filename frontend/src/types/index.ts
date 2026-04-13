// ─── Node Types ────────────────────────────────────────────────
export type NodeStatus = 'ONLINE' | 'OFFLINE' | 'DEGRADED' | 'MAINTENANCE'

export interface EdgeNode {
  uuid: string
  nodeName: string
  cpuCapacity: number
  cpuUsagePercent: number
  totalMemoryMb: number
  availableMemoryMb: number
  latencyMs: number
  bandwidthMbps: number
  currentQueueLength: number
  computationalCapacityMips: number
  status: NodeStatus
  region: string
  ipAddress: string
  updatedAt: string
}

export interface CreateNodeRequest {
  nodeName: string
  cpuCapacity: number
  totalMemoryMb: number
  bandwidthMbps: number
  computationalCapacityMips: number
  region: string
  ipAddress: string
}

// ─── Task Types ────────────────────────────────────────────────
export type TaskStatus = 'PENDING' | 'LOCAL' | 'OFFLOADED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

export interface TaskResponse {
  id: number
  taskName: string
  instructionCount: number
  dataSizeBits: number
  requiredLatencyMs: number
  status: TaskStatus
  assignedNodeUuid: string | null
  actualLatencyMs: number | null
  computedOffloadScore: number | null
  offloadDecision: string | null
  arrivalTimestamp: string
  completedAt: string | null
}

export interface TaskRequest {
  taskName: string
  instructionCount: number
  dataSizeBits: number
  requiredLatencyMs: number
}

export interface OffloadDecision {
  taskId: number
  taskName: string
  decision: 'LOCAL' | 'OFFLOADED'
  selectedNodeUuid: string | null
  selectedNodeName: string
  predictedLatencyMs: number
  fitnessScore: number
  reasoning: string
}

export interface TaskStatistics {
  totalTasks: number
  localTasks: number
  offloadedTasks: number
  completedTasks: number
  failedTasks: number
  avgLatencyMs: number
  offloadRatio: number
}

// ─── WebSocket Types ───────────────────────────────────────────
export interface NodeMetricsMessage {
  uuid: string
  nodeName: string
  cpuUsagePercent: number
  availableMemoryMb: number
  totalMemoryMb: number
  latencyMs: number
  queueLength: number
  status: NodeStatus
  region: string
}

export interface MetricsBroadcast {
  nodes: NodeMetricsMessage[]
  timestamp: number
}

// ─── Auth Types ────────────────────────────────────────────────
export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  username: string
  role: string
}

export interface LoginRequest {
  username: string
  password: string
}

// ─── Graph Types ───────────────────────────────────────────────
export interface GraphNode {
  id: string
  name: string
  type: 'client' | 'edge' | 'cloud'
  status?: NodeStatus
  cpuUsage?: number
  val?: number
  color?: string
}

export interface GraphLink {
  source: string
  target: string
  value?: number
  active?: boolean
}

export interface GraphData {
  nodes: GraphNode[]
  links: GraphLink[]
}

// ─── Chart Types ───────────────────────────────────────────────
export interface LatencyDataPoint {
  time: string
  avgLatency: number
  localLatency: number
  offloadLatency: number
}

export interface ThroughputDataPoint {
  time: string
  tasks: number
  offloaded: number
  local: number
}
