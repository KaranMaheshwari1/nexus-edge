import OffloadTaskForm from '@/components/dashboard/OffloadTaskForm'
import { SectionHeader } from '@/components/ui'
import { Send } from 'lucide-react'

export default function OffloadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Offload Task</h1>
        <p className="text-sm text-gray-500 mt-1">
          Submit a compute task and let the GWO algorithm find the optimal edge node
        </p>
      </div>

      {/* How it Works */}
      <div className="card border-brand-500/20 bg-brand-600/5">
        <h3 className="text-sm font-semibold text-brand-300 mb-2 flex items-center gap-2">
          <Send className="w-4 h-4" /> How Offloading Works
        </h3>
        <p className="text-xs text-gray-400 leading-relaxed">
          The <strong className="text-gray-300">Grey Wolf Optimization (GWO)</strong> algorithm evaluates all
          eligible edge nodes and computes the predicted response delay using the formula:
          <code className="mx-1 px-1.5 py-0.5 bg-surface rounded text-brand-300 font-mono text-[11px]">
            T = D/B + Q + I/C
          </code>
          where D = data size, B = bandwidth, Q = queue delay, I = instructions, C = compute capacity.
          The node with the lowest predicted delay is selected.
        </p>
      </div>

      <OffloadTaskForm />
    </div>
  )
}
