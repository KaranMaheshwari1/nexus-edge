import { useEffect, useState } from 'react'
import { useNodeStore } from '@/store'
import { cn } from '@/lib/utils'
import { Wifi, WifiOff } from 'lucide-react'

export default function WsStatusIndicator() {
  const lastBroadcast = useNodeStore((s) => s.lastBroadcast)
  const [isAlive, setIsAlive] = useState(false)

  useEffect(() => {
    if (!lastBroadcast) return
    setIsAlive(true)
    // Mark as stale if no broadcast in last 5 seconds
    const timer = setTimeout(() => setIsAlive(false), 5000)
    return () => clearTimeout(timer)
  }, [lastBroadcast])

  return (
    <div className={cn(
      'flex items-center gap-1.5 text-xs px-2 py-1 rounded-full border transition-all duration-500',
      isAlive
        ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
        : 'text-gray-600 border-gray-700 bg-transparent'
    )}>
      {isAlive
        ? <Wifi className="w-3 h-3" />
        : <WifiOff className="w-3 h-3" />
      }
      <span className="font-mono">{isAlive ? 'Live' : 'Connecting…'}</span>
      {isAlive && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
      )}
    </div>
  )
}
