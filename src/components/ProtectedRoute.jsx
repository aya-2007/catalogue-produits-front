import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <main className="page">
        <p>Chargement...</p>
      </main>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  if (role && user.role !== role) {
    return (
      <main className="page">
        <h1>Accès refusé</h1>
        <p className="error">
          Vous n’avez pas les droits nécessaires pour accéder à cette page.
        </p>
      </main>
    )
  }

  return children
}