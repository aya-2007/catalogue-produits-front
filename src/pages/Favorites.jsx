import { Link } from 'react-router-dom'
import { useFavorites } from '../context/FavoritesContext'
import FavoriteButton from '../components/FavoriteButton'

export default function Favorites() {
  const { favorites, loading, error } = useFavorites()

  if (loading) {
    return (
      <main className="page">
        <p>Chargement...</p>
      </main>
    )
  }

  return (
    <main className="page">

      <h1>♥ Mes favoris</h1>

      <p>
        Retrouvez tous vos produits préférés.
      </p>

      {error && <p className="error">{error}</p>}

      {!error && favorites.length === 0 && (
        <section className="empty-favorites">

          <span>♡</span>

          <h2>Aucun favori pour le moment</h2>

          <p>
            Ajoutez les produits que vous aimez.
          </p>

          <Link className="button" to="/produits">
            Découvrir les produits
          </Link>

        </section>
      )}

      <div className="product-grid">

        {favorites.map(product => {
          const id = product.id || product._id

          return (
            <article
              className="product-card"
              key={id}
            >

              <FavoriteButton product={product} />

              <img
                src={product.thumbnail}
                alt={product.title}
              />

              <h3>{product.title}</h3>

              <p className="price">
                {product.price} €
              </p>

              <Link
                className="button"
                to={`/produits/${id}`}
              >
                Voir le produit
              </Link>

            </article>
          )
        })}

      </div>

    </main>
  )
}