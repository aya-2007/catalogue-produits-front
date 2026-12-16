import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'

export default function Navbar() {
  const { totalItems } = useCart()
  const { user, isAdmin, logout } = useAuth()
  const { favorites } = useFavorites()

  async function handleLogout() {
    await logout()
  }

  return (
    <nav className="navbar">

      <Link className="brand" to="/">
        Catalogue Produits
      </Link>

      <div className="nav-links">

        <Link to="/">Accueil</Link>

        <Link to="/produits">Produits</Link>

        {user && (
          <Link to="/favoris" className="nav-favorites">
            ♡ Favoris ({favorites.length})
          </Link>
        )}

        <Link to="/panier">
          Panier ({totalItems})
        </Link>

        {user && (
          <Link to="/commandes">
            Mes commandes
          </Link>
        )}

        {isAdmin && (
  <>
    <Link to="/admin">
      Administration
    </Link>

    <Link to="/admin/stats">
      Statistiques
    </Link>
  </>
)}

        {!user && (
          <Link to="/login">Connexion</Link>
        )}

        {!user && (
          <Link to="/register">Inscription</Link>
        )}

        {user && (
          <button
            className="nav-button"
            onClick={handleLogout}
          >
            Déconnexion ({user.nom})
          </button>
        )}

      </div>
    </nav>
  )
}