import { useNodes } from '@/hooks/useQueries'
import NodeCard from './NodeCard'
import { Spinner, EmptyState, SectionHeader } from '@/components/ui'
import { Network } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function DeviceStatusGrid() {
  const { data: nodes, isLoading } = useNodes()
  const navigate = useNavigate()

  return (
    <div>
      <SectionHeader
        title="Edge Node Status"
        sub={nodes ? `${nodes.filter(n => n.status === 'ONLINE').length} / ${nodes.length} online` : undefined}
      />

      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      ) : !nodes?.length ? (
        <EmptyState message="No edge nodes registered" icon={<Network />} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {nodes.map((node) => (
            <NodeCard
              key={node.uuid}
              node={node}
              onClick={() => navigate(`/nodes/${node.uuid}`)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
