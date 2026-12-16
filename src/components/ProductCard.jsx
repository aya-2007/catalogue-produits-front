import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import FavoriteButton from './FavoriteButton'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()

  const id = product.id || product._id

  return (
    <article className="product-card">

      <FavoriteButton product={product} />

      <img
        src={product.thumbnail}
        alt={product.title}
      />

      <h3>{product.title}</h3>

      <p className="category">
        {product.category}
      </p>

      <p className="rating-summary">
        ⭐ {Number(product.rating || 0).toFixed(1)}
        {' '}({product.ratingCount || 0} avis)
      </p>

      <p className="price">
        {Number(product.price).toFixed(2)} €
      </p>

      <div className="card-actions">

        <Link
          className="button secondary"
          to={`/produits/${id}`}
        >
          Détails
        </Link>

        <button
          className="button"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product)}
        >
          {product.stock <= 0
            ? 'Épuisé'
            : 'Ajouter'}
        </button>

      </div>

    </article>
  )
}