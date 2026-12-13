import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import * as api from '../services/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restaurer la session au demarrage
  useEffect(() => {
    let active = true

    api.refreshSession()
      .then((data) => {
        if (active) setUser(data.user)
      })
      .catch(() => {
        if (active) {
          api.clearToken()
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  // Session expiree ou invalide
  useEffect(() => {
    const onUnauthorized = () => {
      api.clearToken()
      setUser(null)
    }

    window.addEventListener(
      'auth:unauthorized',
      onUnauthorized
    )

    return () => {
      window.removeEventListener(
        'auth:unauthorized',
        onUnauthorized
      )
    }
  }, [])

  // Connexion
  async function login(email, password) {
    const data = await api.login(email, password)

    api.setToken(data.token)
    setUser(data.user)

    return data.user
  }

  // Inscription
  async function register(nom, email, password) {
    await api.register(nom, email, password)

    return login(email, password)
  }

  // Deconnexion
  async function logout() {
    try {
      await api.logout()
    } catch (err) {
      console.error('Erreur de déconnexion :', err)
      window.alert(
        'La session serveur n’a pas pu être fermée. Réessayez.'
      )
      return
    }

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