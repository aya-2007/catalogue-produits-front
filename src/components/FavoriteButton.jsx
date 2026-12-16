import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'

export default function FavoriteButton({ product }) {
  const { user } = useAuth()
  const { isFavorite, toggleFavorite, loading } =
    useFavorites()

  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const id = product.id || product._id
  const active = isFavorite(id)

  async function handleClick(e) {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      navigate('/login')
      return
    }

    if (busy) return

    setBusy(true)
    setError('')

    try {
      await toggleFavorite(product)
    } catch (err) {
      if (err.status === 401) {
        navigate('/login')
      } else {
        setError(err.message)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className={`favorite-button ${active ? 'active' : ''}`}
        onClick={handleClick}
        disabled={busy || loading}
        aria-pressed={active}
        aria-label={
          active
            ? 'Retirer des favoris'
            : 'Ajouter aux favoris'
        }
        title={
          active
            ? 'Retirer des favoris'
            : 'Ajouter aux favoris'
        }
      >
        {active ? '♥' : '♡'}
      </button>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  )
}