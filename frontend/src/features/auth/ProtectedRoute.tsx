import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ padding: 40, color: '#5d6d69' }}>Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}
