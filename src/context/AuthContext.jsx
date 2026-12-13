import { createContext, useContext, useEffect, useState } from 'react'
import * as api from '../services/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!api.getToken())

  // Récupérer l'utilisateur au chargement
  useEffect(() => {
    if (!api.getToken()) return

    api.getMe()
      .then((data) => setUser(data.user))
      .catch(() => api.clearToken())
      .finally(() => setLoading(false))
  }, [])

  // Déconnexion automatique en cas de 401
  useEffect(() => {
    const onUnauthorized = () => setUser(null)

    window.addEventListener('auth:unauthorized', onUnauthorized)

    return () =>
      window.removeEventListener('auth:unauthorized', onUnauthorized)
  }, [])

  async function login(email, password) {
    const data = await api.login(email, password)

    api.setToken(data.token)
    setUser(data.user)

    return data.user
  }

  async function register(nom, email, password) {
    await api.register(nom, email, password)

    return login(email, password)
  }

  function logout() {
    api.clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}