import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import { useAuth } from './AuthContext'

import {
  getFavorites,
  addFavorite,
  removeFavorite
} from '../services/api'

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const { user } = useAuth()

  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    setFavorites([])
    setError('')
    setLoading(Boolean(user))

    if (user) {
      getFavorites()
        .then(data => {
          if (active) setFavorites(data)
        })
        .catch(err => {
          if (active) setError(err.message)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    return () => {
      active = false
    }
  }, [user])

  function isFavorite(id) {
    return favorites.some(
      product => (product.id || product._id) === id
    )
  }

  async function toggleFavorite(product) {
    const id = product.id || product._id

    if (isFavorite(id)) {
      await removeFavorite(id)

      setFavorites(previous =>
        previous.filter(
          item => (item.id || item._id) !== id
        )
      )
    } else {
      await addFavorite(id)

      setFavorites(previous =>
        previous.some(item =>
          (item.id || item._id) === id
        )
          ? previous
          : [...previous, product]
      )
    }
  }

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        loading,
        error,
        isFavorite,
        toggleFavorite
      }}
    >
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  return useContext(FavoritesContext)
}