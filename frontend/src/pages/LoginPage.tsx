import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLogin } from '@/hooks/useQueries'
import { Spinner } from '@/components/ui'
import { Zap, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm] = useState({ username: 'admin', password: 'admin123' })
  const [showPass, setShowPass] = useState(false)
  const { mutate: login, isPending, error } = useLogin()
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    login(form, { onSuccess: () => navigate('/') })
  }

  return (
    <div className="min-h-screen bg-surface bg-grid-pattern flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-slide-up">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center mb-3">
            <Zap className="w-7 h-7 text-brand-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Nexus Edge</h1>
          <p className="text-sm text-gray-500 mt-1">Task Offloader Dashboard</p>
        </div>

        <div className="card">
          <h2 className="text-base font-semibold text-gray-100 mb-4">Sign in</h2>

          {error && (
            <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-900/30 border border-red-500/30 text-red-400 text-sm">
              Invalid credentials. Try admin / admin123
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Username</label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors font-mono"
                placeholder="admin"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 pr-10 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors font-mono"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isPending} className="btn btn-primary w-full justify-center py-2.5 mt-2">
              {isPending ? <Spinner size="sm" /> : null}
              {isPending ? 'Authenticating…' : 'Sign In'}
            </button>
          </form>

          <p className="text-xs text-gray-600 text-center mt-4">
            Default: <span className="font-mono text-gray-500">admin</span> /{' '}
            <span className="font-mono text-gray-500">admin123</span>
          </p>
        </div>
      </div>
    </div>
  )
}
