import { useEffect, useRef, useCallback } from 'react'
import { Client, IMessage } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useNodeStore, useTaskStore } from '@/store'
import type { MetricsBroadcast, TaskStatistics } from '@/types'

const WS_URL = '/ws'
const BATCH_INTERVAL_MS = 16 // ~60fps

export function useOffloadWebSocket() {
  const clientRef = useRef<Client | null>(null)
  const pendingMetricsRef = useRef<MetricsBroadcast | null>(null)
  const animFrameRef = useRef<number>(0)

  const updateLiveMetrics = useNodeStore((s) => s.updateLiveMetrics)
  const setStatistics = useTaskStore((s) => s.setStatistics)
  const addLatencyPoint = useTaskStore((s) => s.addLatencyPoint)

  // Flush batched metrics at 60fps
  const flushMetrics = useCallback(() => {
    if (pendingMetricsRef.current) {
      updateLiveMetrics(pendingMetricsRef.current.nodes)
      pendingMetricsRef.current = null
    }
    animFrameRef.current = requestAnimationFrame(flushMetrics)
  }, [updateLiveMetrics])

  useEffect(() => {
    const token = localStorage.getItem('nexus_token') || 
                  JSON.parse(localStorage.getItem('nexus_auth') || '{}')?.state?.token

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('[WS] Connected to Nexus Edge broker')

        // Subscribe to node metrics
        client.subscribe('/topic/metrics', (msg: IMessage) => {
          try {
            const broadcast: MetricsBroadcast = JSON.parse(msg.body)
            // Buffer - will be flushed on next animation frame
            pendingMetricsRef.current = broadcast
          } catch (e) {
            console.warn('[WS] Failed to parse metrics message', e)
          }
        })

        // Subscribe to task statistics
        client.subscribe('/topic/statistics', (msg: IMessage) => {
          try {
            const stats: TaskStatistics = JSON.parse(msg.body)
            setStatistics(stats)
            if (stats.avgLatencyMs > 0) {
              addLatencyPoint(stats.avgLatencyMs)
            }
          } catch (e) {
            console.warn('[WS] Failed to parse statistics message', e)
          }
        })
      },
      onDisconnect: () => console.log('[WS] Disconnected'),
      onStompError: (frame) => console.error('[WS] STOMP error', frame),
    })

    client.activate()
    clientRef.current = client

    // Start 60fps flush loop
    animFrameRef.current = requestAnimationFrame(flushMetrics)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
      client.deactivate()
    }
  }, [flushMetrics, setStatistics, addLatencyPoint])

  const sendMessage = useCallback((destination: string, body: unknown) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish({
        destination,
        body: JSON.stringify(body),
      })
    }
  }, [])

  return { sendMessage, isConnected: () => clientRef.current?.connected ?? false }
}
