import { useRef, useEffect, useMemo, useState, useCallback } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { useNodeStore } from '@/store'
import { useNodes } from '@/hooks/useQueries'
import { SectionHeader } from '@/components/ui'
import { nodeGraphColor } from '@/lib/utils'
import type { GraphData, GraphNode, GraphLink } from '@/types'

export default function TaskFlowGraph() {
  const { data: nodes } = useNodes()
  const liveMetrics = useNodeStore((s) => s.liveMetrics)
  const graphRef = useRef<any>(null)
  const [dimensions, setDimensions] = useState({ width: 600, height: 380 })
  const containerRef = useRef<HTMLDivElement>(null)

  // Responsive sizing
  useEffect(() => {
    const obs = new ResizeObserver(([entry]) => {
      setDimensions({
        width:  entry.contentRect.width,
        height: Math.max(340, entry.contentRect.width * 0.55),
      })
    })
    if (containerRef.current) obs.observe(containerRef.current)
    return () => obs.disconnect()
  }, [])

  // Build graph data from nodes + live metrics
  const graphData = useMemo<GraphData>(() => {
    const graphNodes: GraphNode[] = [
      { id: 'client', name: 'Client Device', type: 'client', val: 12, color: '#06b6d4' },
    ]
    const links: GraphLink[] = []

    nodes?.forEach((node) => {
      const live = liveMetrics.get(node.uuid)
      const cpu    = live?.cpuUsagePercent ?? node.cpuUsagePercent
      const status = live?.status ?? node.status

      graphNodes.push({
        id:     node.uuid,
        name:   node.nodeName,
        type:   'edge',
        status: status,
        cpuUsage: cpu,
        val:    8 + (cpu / 100) * 6,
        color:  nodeGraphColor(status, cpu),
      })

      links.push({
        source: 'client',
        target: node.uuid,
        value:  Math.max(1, 10 - node.currentQueueLength),
        active: status === 'ONLINE',
      })
    })

    return { nodes: graphNodes, links }
  }, [nodes, liveMetrics])

  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D) => {
    const r = (node.val ?? 6) * 0.85
    // Glow
    ctx.shadowBlur = 14
    ctx.shadowColor = node.color ?? '#6366f1'
    ctx.beginPath()
    ctx.arc(node.x, node.y, r, 0, 2 * Math.PI)
    ctx.fillStyle = node.color ?? '#6366f1'
    ctx.fill()
    ctx.shadowBlur = 0

    // Ring for client node
    if (node.type === 'client') {
      ctx.strokeStyle = 'rgba(6,182,212,0.5)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(node.x, node.y, r + 4, 0, 2 * Math.PI)
      ctx.stroke()
    }

    // Label
    ctx.font = `500 ${r * 0.9}px Inter, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#f3f4f6'
    ctx.fillText(
      node.name.length > 12 ? node.name.slice(0, 10) + '…' : node.name,
      node.x,
      node.y + r + 9
    )
  }, [])

  return (
    <div className="card">
      <SectionHeader
        title="Network Task Flow Graph"
        sub="Live force-directed view of edge topology"
      />
      <div ref={containerRef} className="rounded-lg overflow-hidden bg-surface border border-surface-border">
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="#0f1117"
          linkColor={() => 'rgba(99,102,241,0.35)'}
          linkWidth={(link: any) => link.active ? 1.5 : 0.5}
          linkDirectionalParticles={3}
          linkDirectionalParticleWidth={(link: any) => link.active ? 2.5 : 0}
          linkDirectionalParticleColor={() => '#818cf8'}
          linkDirectionalParticleSpeed={0.006}
          nodeCanvasObject={paintNode}
          nodeCanvasObjectMode={() => 'replace'}
          cooldownTicks={100}
          nodeLabel={(n: any) => `${n.name}${n.cpuUsage !== undefined ? ` · CPU: ${n.cpuUsage?.toFixed(1)}%` : ''}`}
          enableNodeDrag
          enableZoomInteraction
        />
      </div>
    </div>
  )
}
