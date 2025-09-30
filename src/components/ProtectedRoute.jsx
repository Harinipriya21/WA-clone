import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children }) {
  const { token } = useSelector((s) => s.auth)
  const stored = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (!(token || stored)) return <Navigate to="/login" />
  return children
}
