import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function ProtectedRoute({ roles, children }) {
  const { auth } = useAuth()
  if (!auth?.token) return <Navigate to="/login" replace />
  if (roles && !roles.includes(auth.role)) return <Navigate to="/projects" replace />
  return children
}
