import { Routes, Route } from 'react-router-dom'
import ErrorBoundary from '@/components/layout/ErrorBoundary'
import AppLayout from '@/components/layout/AppLayout'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import LoginPage      from '@/pages/LoginPage'
import DashboardPage  from '@/pages/DashboardPage'
import NodesPage      from '@/pages/NodesPage'
import NodeDetailPage from '@/pages/NodeDetailPage'
import TasksPage      from '@/pages/TasksPage'
import OffloadPage    from '@/pages/OffloadPage'

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/"              element={<DashboardPage />} />
          <Route path="/nodes"         element={<NodesPage />} />
          <Route path="/nodes/:uuid"   element={<NodeDetailPage />} />
          <Route path="/tasks"         element={<TasksPage />} />
          <Route path="/offload"       element={<OffloadPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  )
}
