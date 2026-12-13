import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { totalItems } = useCart()
  const { user, isAdmin, logout } = useAuth()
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

        <Link to="/panier">
          Panier ({totalItems})
        </Link>

        {user && (
          <Link to="/commandes">Mes commandes</Link>
        )}

        {isAdmin && (
          <Link to="/admin">Administration</Link>
        )}

        {!user && (
          <Link to="/login">Connexion</Link>
        )}

        {!user && (
          <Link to="/register">Inscription</Link>
        )}

        {user && (
          <button className="nav-button" onClick={handleLogout}>
            Déconnexion ({user.nom})
          </button>
        )}

      </div>
    </nav>
  )
}